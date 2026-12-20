import makeDir from 'make-dir';
import path from 'path';
import container from './inversify.config.js';
import {TYPES} from './types.js';
import Bot from './bot.js';
import Config from './services/config.js';
import FileCacheProvider from './services/file-cache.js';
import prepareYtDlp from './utils/prepare-yt-dlp.js';
import VoiceCommandBridge from './services/voice-command-bridge.js';
import VoiceCommandService from './services/voice-command-service.js';

const bot = container.get<Bot>(TYPES.Bot);

const startBot = async () => {
  // Create data directories if necessary
  const config = container.get<Config>(TYPES.Config);

  await makeDir(config.DATA_DIR);
  await makeDir(config.CACHE_DIR);
  await makeDir(path.join(config.CACHE_DIR, 'tmp'));

  await container.get<FileCacheProvider>(TYPES.FileCache).cleanup();
  await prepareYtDlp(config);
  const voiceCommandBridge = container.get<VoiceCommandBridge>(TYPES.Services.VoiceCommandBridge);
  voiceCommandBridge.setVoiceCommandService(container.get<VoiceCommandService>(TYPES.Services.VoiceCommandService));
  voiceCommandBridge.start();

  await bot.register();
};

export {startBot};
