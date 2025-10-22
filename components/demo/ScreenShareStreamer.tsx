/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/**
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { useEffect, useRef } from 'react';
import { useLiveAPIContext } from '@/contexts/LiveAPIContext';

const FRAME_RATE = 10; // frames per second
const JPEG_QUALITY = 0.7;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // remove the "data:image/jpeg;base64," part
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error('Failed to convert blob to base64.'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default function ScreenShareStreamer() {
  const { client, videoStream, isScreenSharing, connected } =
    useLiveAPIContext();
  const videoRef = useRef<HTMLVideoElement>(document.createElement('video'));
  const canvasRef = useRef<HTMLCanvasElement>(
    document.createElement('canvas'),
  );
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (connected && isScreenSharing && videoStream) {
      const videoEl = videoRef.current;
      videoEl.srcObject = videoStream;
      videoEl.muted = true;
      videoEl
        .play()
        .catch(e => console.error('Error playing video for streaming:', e));

      const canvasEl = canvasRef.current;
      const ctx = canvasEl.getContext('2d');

      const sendFrame = () => {
        if (!ctx || videoEl.paused || videoEl.ended || videoEl.videoWidth === 0)
          return;

        canvasEl.width = videoEl.videoWidth;
        canvasEl.height = videoEl.videoHeight;
        ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight);

        canvasEl.toBlob(
          async blob => {
            if (blob && client.status === 'connected') {
              try {
                const base64Data = await blobToBase64(blob);
                client.sendRealtimeInput([
                  {
                    mimeType: 'image/jpeg',
                    data: base64Data,
                  },
                ]);
              } catch (e) {
                console.error('Error processing or sending frame:', e);
              }
            }
          },
          'image/jpeg',
          JPEG_QUALITY,
        );
      };

      intervalRef.current = window.setInterval(sendFrame, 1000 / FRAME_RATE);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const videoEl = videoRef.current;
      videoEl.srcObject = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isScreenSharing, videoStream, client, connected]);

  return null;
}