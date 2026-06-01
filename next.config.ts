import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Backend rasm hostlari (S3/MinIO) keyingi sprintlarda qo'shiladi.
};

export default withNextIntl(nextConfig);
