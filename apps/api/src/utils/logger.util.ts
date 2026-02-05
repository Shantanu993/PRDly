type LogLevel = "debug" | "info" | "warn" | "error";

interface LogMeta {
  requestId?: string;
  userId?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  durationMs?: number;
  [key: string]: unknown;
}

const isProd = process.env.NODE_ENV === "production";

const formatMessage = (level: LogLevel, message: string, meta?: LogMeta): string => {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };

  return JSON.stringify(payload);
};

export const logger = {
  debug: (message: string, meta?: LogMeta) => {
    if (!isProd) {
      console.debug(formatMessage("debug", message, meta));
    }
  },
  info: (message: string, meta?: LogMeta) => {
    console.info(formatMessage("info", message, meta));
  },
  warn: (message: string, meta?: LogMeta) => {
    console.warn(formatMessage("warn", message, meta));
  },
  error: (message: string, meta?: LogMeta) => {
    console.error(formatMessage("error", message, meta));
  },
};

export type { LogMeta };
