import jwt from "jsonwebtoken";
import { AppError } from "../middleware/error.middleware";

interface TokenPayload {
  id: string;
  email: string;
  tier: string;
}

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

export class JWTUtil {
  private static getAccessTokenSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }
    return secret;
  }

  private static getRefreshTokenSecret(): string {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw new Error("JWT_REFRESH_SECRET is not defined in environment variables");
    }
    return secret;
  }

  private static getAccessTokenExpiry(): string {
    return process.env.JWT_EXPIRES_IN || "15m";
  }

  private static getRefreshTokenExpiry(): string {
    return process.env.JWT_REFRESH_EXPIRES_IN || "7d";
  }

  /**
   * Generate access and refresh tokens for a user
   */
  static generateTokens(payload: TokenPayload): TokenResponse {
    const accessToken = jwt.sign(payload, this.getAccessTokenSecret(), {
      expiresIn: this.getAccessTokenExpiry(),
    });

    const refreshToken = jwt.sign(
      { id: payload.id }, // Refresh token only needs user ID
      this.getRefreshTokenSecret(),
      { expiresIn: this.getRefreshTokenExpiry() },
    );

    return { accessToken, refreshToken };
  }

  /**
   * Verify and decode access token
   */
  static verifyAccessToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.getAccessTokenSecret()) as TokenPayload;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AppError("Access token expired", 401);
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AppError("Invalid access token", 401);
      }
      throw new AppError("Token verification failed", 401);
    }
  }

  /**
   * Verify and decode refresh token
   */
  static verifyRefreshToken(token: string): { id: string } {
    try {
      const decoded = jwt.verify(token, this.getRefreshTokenSecret()) as { id: string };
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AppError("Refresh token expired", 401);
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AppError("Invalid refresh token", 401);
      }
      throw new AppError("Token verification failed", 401);
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  static decodeToken(token: string): any {
    return jwt.decode(token);
  }
}
