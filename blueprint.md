# Blueprint: Universal Video & Audio Downloader

## 1. Overview

This document outlines the final state of the Universal Video & Audio Downloader, a web application designed to fetch and download media from a wide variety of online sources. The application is built with Next.js and leverages the powerful `yt-dlp` command-line tool, along with `ffmpeg`, to provide broad compatibility and format conversion capabilities.

## 2. Core Architecture

*   **Frontend:** A responsive and modern user interface built with Next.js and React, styled with Tailwind CSS. All components are contained within `src/app/page.tsx`.
*   **Backend Logic:**
    *   **Media Info:** A Next.js Server Action (`src/app/actions.ts`) handles fetching media metadata (title, formats, resolutions, audio bitrates).
    *   **Media Download:** A dedicated API Route (`src/app/api/download/route.ts`) streams the selected media directly to the user.
*   **Core Dependencies:**
    *   **`yt-dlp-wrap`:** A Node.js wrapper for the `yt-dlp` binary. The application automatically downloads the latest version of `yt-dlp` at runtime.
    *   **`ffmpeg`:** This crucial dependency is included in the project's environment via `.idx/dev.nix`. It is used by `yt-dlp` for video merging and audio extraction.

## 3. Features & User Experience

*   **Modern, Responsive UI:** A clean, intuitive interface that works seamlessly on both desktop and mobile devices.
*   **Internationalization Support:** 
    *   **Arabic Font:** Includes the "Tajawal" Google Font for clear and correct rendering of Arabic text.
    *   **RTL Text Direction:** Automatically handles right-to-left display for titles in languages like Arabic.
    *   **Unicode Filenames:** Correctly preserves international characters (including Arabic) in saved filenames.
*   **Dual-Mode Downloads:** Users can choose between downloading a full "Video" or an "Audio (MP3)" of the source media.
*   **Automatic Media Detection:** The application automatically fetches the media's title and a list of available formats as the user types a URL.
*   **Dynamic Quality Selection:** The format dropdown automatically populates with relevant quality options (e.g., resolutions for video, bitrates for audio).
*   **Download In-Progress Indicator:** When the download button is clicked, it enters a "Preparing..." state for immediate user feedback.
*   **Custom Filenames:** Users can specify a custom filename before downloading.
*   **Clear Error Handling:** Provides user-friendly error messages for invalid URLs or private/blocked content.

## 4. Known Limitation: Vimeo

During development, it was discovered that Vimeo employs aggressive anti-scraping measures that block automated tools like `yt-dlp`. An informational note is included in the UI to manage user expectations.

## 5. Final Implementation Status

The project is complete and fully functional. It successfully functions as a universal video and audio downloader with a polished and professional user experience, including robust internationalization support.
