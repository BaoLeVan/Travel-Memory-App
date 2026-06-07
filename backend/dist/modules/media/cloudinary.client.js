"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCloudinaryClient = getCloudinaryClient;
const cloudinary_1 = require("cloudinary");
let configured = false;
function getCloudinaryClient() {
    if (!configured) {
        cloudinary_1.v2.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
            secure: (process.env.CLOUDINARY_SECURE || 'true') === 'true',
        });
        configured = true;
    }
    return cloudinary_1.v2;
}
//# sourceMappingURL=cloudinary.client.js.map