import { NextRequest, NextResponse } from 'next/server';
import YtDlpWrap from 'yt-dlp-wrap';
import path from 'path';

// This function will ensure the latest yt-dlp binary is downloaded and ready.
async function initializeYtDlp() {
  const projectRoot = process.cwd();
  const binaryPath = path.join(projectRoot, 'yt-dlp_binary');
  try {
    require('fs').accessSync(binaryPath);
  } catch (error) {
    await YtDlpWrap.downloadFromGithub(binaryPath);
  }
  return new YtDlpWrap(binaryPath);
}

let ytDlpWrap: YtDlpWrap;

const FAKE_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');
  const formatId = searchParams.get('formatId');
  const type = searchParams.get('type') || 'video';
  let filename = searchParams.get('filename') || 'media';

  if (!url || !formatId) {
    return new NextResponse('Missing URL or format ID', { status: 400 });
  }

  try {
    if (!ytDlpWrap) {
      ytDlpWrap = await initializeYtDlp();
    }

    const videoHost = new URL(url).hostname;

    let commandArgs: string[];
    let contentType: string;

    if (type === 'audio') {
        commandArgs = [
            url,
            '-f', formatId,
            '--extract-audio',
            '--audio-format', 'mp3',
            '--audio-quality', '0', // Best quality
            '-o', '-', // Output to stdout
             '--no-check-certificate',
            '--user-agent', FAKE_USER_AGENT,
            '--referer', `https://${videoHost}/`
        ];
        contentType = 'audio/mpeg';
        if (!filename.toLowerCase().endsWith('.mp3')) {
            filename += '.mp3';
        }
    } else { // video
        commandArgs = [
            url,
            '-f', formatId,
            '--remux-video', 'mp4', // Remux to mp4 container
            '-o', '-', // Output to stdout
             '--no-check-certificate',
            '--user-agent', FAKE_USER_AGENT,
            '--referer', `https://${videoHost}/`
        ];
        contentType = 'video/mp4';
        if (!filename.toLowerCase().endsWith('.mp4')) {
            filename += '.mp4';
        }
    }

    const readableStream = ytDlpWrap.execStream(commandArgs);

    const response = new NextResponse(readableStream as any);
    
    const safeFilename = filename.replace(/[^a-z0-9_.-]/gi, '_');
    response.headers.set('Content-Type', contentType);
    response.headers.set('Content-Disposition', `attachment; filename="${safeFilename}"`);

    return response;

  } catch (error: any) {
    console.error('[DEBUG] Detailed error from yt-dlp-wrap download:', error);
    return NextResponse.json(
        { error: 'An unexpected error occurred during the download process.' },
        { status: 500 }
    );
  }
}
