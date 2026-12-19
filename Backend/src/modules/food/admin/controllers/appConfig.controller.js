import { sendResponse } from '../../../../utils/response.js';
import { ValidationError } from '../../../../core/auth/errors.js';
import { storeImageBuffer, storeFileBuffer } from '../../../../services/storage.service.js';
import {
    APP_CONFIG_DEFAULTS,
    getAppConfig,
    saveAppConfig,
    isPublicAppConfigKey
} from '../services/appConfig.service.js';

export const getPublicAppConfigController = async (req, res, next) => {
    try {
        const key = String(req.params.key || '');
        if (!isPublicAppConfigKey(key)) throw new ValidationError('Unknown config key');
        const data = await getAppConfig(key);
        res.set('Cache-Control', 'public, max-age=30');
        return sendResponse(res, 200, 'Config fetched', data);
    } catch (error) {
        next(error);
    }
};

export const getAdminAppConfigController = async (req, res, next) => {
    try {
        const data = await getAppConfig(req.params.key);
        return sendResponse(res, 200, 'Config fetched', data);
    } catch (error) {
        next(error);
    }
};

export const getAdminAppConfigDefaultsController = async (req, res, next) => {
    try {
        const key = String(req.params.key || '').toLowerCase();
        const def = APP_CONFIG_DEFAULTS[key];
        if (!def) throw new ValidationError('Unknown config key');
        return sendResponse(res, 200, 'Defaults fetched', def.value);
    } catch (error) {
        next(error);
    }
};

export const saveAdminAppConfigController = async (req, res, next) => {
    try {
        const data = await saveAppConfig(req.params.key, req.body ?? {}, req.user);
        return sendResponse(res, 200, 'Saved successfully', data);
    } catch (error) {
        next(error);
    }
};

/** POST multipart `file` -> { url, type } (images are resized/compressed, videos stored as is). */
export const uploadAppConfigMediaController = async (req, res, next) => {
    try {
        const file = req.file;
        if (!file?.buffer?.length) throw new ValidationError('No file provided');
        const isVideo = String(file.mimetype || '').startsWith('video/');
        const stored = isVideo
            ? await storeFileBuffer(file.buffer, 'food/app-config', file.originalname)
            : await storeImageBuffer(file.buffer, 'food/app-config', { maxWidth: 1600 });
        const url = stored?.secure_url || stored?.url || '';
        return sendResponse(res, 200, 'Uploaded', { url, type: isVideo ? 'video' : 'image' });
    } catch (error) {
        next(error);
    }
};
