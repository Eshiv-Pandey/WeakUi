import stickerPackage from "../packages/stickers/package.json";

export const STICKER_PACKAGE_NAME = stickerPackage.name;
export const STICKER_PACKAGE_VERSION = stickerPackage.version;
export const STICKER_PACKAGE_DOWNLOAD = `/downloads/${STICKER_PACKAGE_NAME}-${STICKER_PACKAGE_VERSION}.tgz`;
export const STICKER_PACKAGE_INSTALL = `npm install https://raw.githubusercontent.com/Eshiv-Pandey/WeakUi/main/public${STICKER_PACKAGE_DOWNLOAD}`;
