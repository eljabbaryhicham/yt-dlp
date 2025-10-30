'use server';

import YtDlpWrap from 'yt-dlp-wrap';
import path from 'path';

// This function will ensure the latest yt-dlp binary is downloaded and ready.
async function initializeYtDlp() {
  const projectRoot = process.cwd();
  const binaryPath = path.join(projectRoot, 'yt-dlp_binary');
  await YtDlpWrap.downloadFromGithub(binaryPath);
  return new YtDlpWrap(binaryPath);
}

let ytDlpWrap: YtDlpWrap;

const FAKE_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36';

export async function getVideoInfo(url: string) {
  try {
    if (!ytDlpWrap) {
      ytDlpWrap = await initializeYtDlp();
    }

    const videoHost = new URL(url).hostname;

    const stdout = await ytDlpWrap.execPromise([
      url,
      '--dump-single-json',
      '--no-warnings',
      '--no-check-certificate',
      '--user-agent', FAKE_USER_AGENT,
      '--referer', `https://${videoHost}/`
    ]);

    const videoInfo = JSON.parse(stdout);

    return {
      title: videoInfo.title,
      formats: videoInfo.formats.map((f: any) => ({
        format_id: f.format_id,
        format_note: f.format_note || f.format,
        filesize: f.filesize,
        resolution: f.resolution || 'audio only',
        abr: f.abr, // Audio Bitrate
      })),
    };
  } catch (error: any) {
    console.error('[DEBUG] Detailed error from yt-dlp-wrap:', error);

    if (error.message && error.message.includes('The web client only works when logged-in')) {
      return {
        error: 'This video is private or requires a login to view. Please try a public video.',
      };
    }

    return {
      error: `An unexpected error occurred. Please check the URL or try a different video.`,
    };
  }
}
