/**
 * Agentic Harness - Stagehand-style browser actions over the shared CDP session.
 */

const { cdpSession } = require('./mcpBrowserTools');

class StagehandEngine {
  constructor(session = cdpSession) {
    this.session = session;
  }

  async init(url = 'https://duckduckgo.com') {
    return await this.session.navigate(url);
  }

  async act(actionInstruction) {
    if (!actionInstruction || typeof actionInstruction !== 'string') {
      throw new Error('Action instruction is required');
    }

    const youtubePlayMatch = actionInstruction.match(
      /\bplay\s+(.+?)(?:\s+(?:song|video|music))?(?:\s+(?:on|in)\s+youtube)?\s*[.!?]*$/i
    );
    const isYouTubeContext =
      /\byoutube\b/i.test(actionInstruction) ||
      /(?:^|\.)youtube\.com(?:\/|$)/i.test(this.session.activeUrl || '');
    if (isYouTubeContext && youtubePlayMatch) {
      const query = youtubePlayMatch[1].replace(/^(?:the|a)\s+/i, '').trim();
      if (!query) {
        return { success: false, primitive: 'act', error: 'A video or song name is required.' };
      }

      const resultsUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
      const navigation = await this.session.navigate(resultsUrl);
      if (!navigation?.success) {
        return { success: false, primitive: 'act', actionType: 'play', ...navigation };
      }

      const resultSelector = 'a#video-title';
      if (!(await this.session.waitForSelector(resultSelector, 15000))) {
        return {
          success: false,
          primitive: 'act',
          actionType: 'play',
          url: this.session.activeUrl,
          error: 'YouTube loaded, but no video result was available to play.'
        };
      }

      const clicked = await this.session.click(resultSelector);
      if (!clicked.success) {
        return { success: false, primitive: 'act', actionType: 'play', ...clicked };
      }
      if (!(await this.session.waitForSelector('video.html5-main-video', 15000))) {
        return {
          success: false,
          primitive: 'act',
          actionType: 'play',
          url: this.session.activeUrl,
          error: 'The selected YouTube result did not load a video player.'
        };
      }

      let playback = await this.session.evaluate(`(() => {
        const video = document.querySelector('video.html5-main-video');
        return video ? { paused: video.paused, title: document.title, url: location.href } : null;
      })()`);
      if (playback?.url) this.session.activeUrl = playback.url;
      if (playback?.paused) {
        const playButtonVisible = await this.session.evaluate(`(() => {
          const button = document.querySelector('button.ytp-large-play-button');
          if (!button) return false;
          const rect = button.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        })()`);
        if (playButtonVisible) {
          await this.session.click('button.ytp-large-play-button');
          await new Promise((resolve) => setTimeout(resolve, 1200));
          playback = await this.session.evaluate(`(() => {
            const video = document.querySelector('video.html5-main-video');
            return video ? { paused: video.paused, title: document.title, url: location.href } : null;
          })()`);
          if (playback?.url) this.session.activeUrl = playback.url;
        }
      }

      if (!playback || playback.paused) {
        return {
          success: false,
          primitive: 'act',
          actionType: 'play',
          url: this.session.activeUrl,
          error: 'The YouTube video opened but playback did not start.'
        };
      }
      return {
        success: true,
        primitive: 'act',
        actionType: 'play',
        query,
        title: playback.title,
        url: this.session.activeUrl
      };
    }

    const navigationMatch = actionInstruction.match(/^\s*(?:open|go to|navigate to|visit)\s+(.+?)\s*[.!?]*$/i);
    if (navigationMatch) {
      const destination = navigationMatch[1].trim();
      let url = destination;
      if (!/^(?:https?|file|about):/i.test(url)) {
        if (/youtube/i.test(url)) url = 'https://www.youtube.com';
        else if (/^(?:www\.)?[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(url)) url = `https://${url}`;
        else {
          return {
            success: false,
            primitive: 'act',
            actionType: 'navigate',
            error: `Could not resolve "${destination}" to a web address.`
          };
        }
      }
      return { primitive: 'act', actionType: 'navigate', ...(await this.session.navigate(url)) };
    }

    const typeMatch = actionInstruction.match(
      /^\s*(?:type|write|enter)\s+["']([\s\S]+?)["']\s+(?:in|into)\s+(.+?)\s*$/i
    );
    if (typeMatch) {
      const [, text, target] = typeMatch;
      const selector = await this.session.findSelectorByText(target);
      if (!selector) {
        return {
          success: false,
          primitive: 'act',
          actionType: 'type',
          target,
          error: `Could not find a visible input matching "${target}".`
        };
      }
      return {
        primitive: 'act',
        actionType: 'type',
        target,
        ...(await this.session.type(selector, text))
      };
    }

    const clickMatch = actionInstruction.match(/^\s*(?:click|select)\s+(?:on\s+)?(.+?)\s*[.!?]*$/i);
    if (clickMatch) {
      const target = clickMatch[1].replace(/\s+(?:button|link)$/i, '').trim();
      const selector = /^(?:#|\.|\[)/.test(target)
        ? target
        : await this.session.findSelectorByText(target);
      if (!selector) {
        return {
          success: false,
          primitive: 'act',
          actionType: 'click',
          target,
          error: `Could not find a visible page control matching "${target}".`
        };
      }
      return {
        primitive: 'act',
        actionType: 'click',
        target,
        ...(await this.session.click(selector))
      };
    }

    return {
      success: false,
      primitive: 'act',
      instruction: actionInstruction,
      url: this.session.activeUrl,
      error: 'Unsupported browser action. Use open/go to, click/select, type into, or play a named YouTube video.'
    };
  }

  async extract(extractionInstruction, schema = null) {
    const page = await this.session.getDom({ previewLength: 1000000 });
    const html = page.preview || '';
    const results = {
      instruction: extractionInstruction,
      url: page.url || this.session.activeUrl,
      timestamp: new Date().toISOString()
    };

    const headings = [];
    const headingRegex = /<h[1-3][^>]*>([^<]+)<\/h[1-3]>/gi;
    let match;
    while ((match = headingRegex.exec(html)) !== null && headings.length < 10) {
      headings.push(match[1].trim());
    }
    results.headings = headings;

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    results.pageTitle = titleMatch ? titleMatch[1].trim() : '';
    if (schema) results.schema = schema;
    return results;
  }

  async observe(instruction = 'what actions can I take on this page?') {
    const page = await this.session.getDom({ previewLength: 1000000 });
    const html = page.preview || '';
    const observations = [];

    if (html.includes('<input')) observations.push('Text inputs available for search or form submission');
    if (html.includes('<button') || html.includes('type="submit"')) observations.push('Action buttons detected');
    if (html.includes('<nav') || html.includes('role="navigation"')) observations.push('Navigation bar with category links');

    return {
      url: page.url || this.session.activeUrl,
      instruction,
      observations: observations.length > 0 ? observations : ['Page content loaded and inspectable']
    };
  }
}

const defaultStagehand = new StagehandEngine();

module.exports = {
  StagehandEngine,
  act: (instruction) => defaultStagehand.act(instruction),
  extract: (instruction, schema) => defaultStagehand.extract(instruction, schema),
  observe: (instruction) => defaultStagehand.observe(instruction),
  sourceRepo: 'https://github.com/browserbase/stagehand'
};
