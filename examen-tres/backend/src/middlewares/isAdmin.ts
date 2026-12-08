import type { NextFunction, Request, Response } from "express";

interface AuthenticatedRequest extends Request {
    user?: {
        role?: string;
    };
}


export const isAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'forbidden' });
    }
    next();
};