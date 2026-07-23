import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Role, Permission, ROLE_PERMISSIONS } from "../config/permissions";
import { STORAGE_KEYS } from "@/constants";

interface PermissionContextType {
    role: Role | null;
    hasPermission: (permission: Permission) => boolean;
    refreshPermissions: () => void;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

export const PermissionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [role, setRole] = useState<Role | null>(null);
    const [userPermissions, setUserPermissions] = useState<Permission[]>([]);

    const refreshPermissions = () => {
        // Read role from cookie
        const storedRole = Cookies.get(STORAGE_KEYS.ROLE) as Role;
        if (storedRole) {
            setRole(storedRole);
        } else {
            setRole(null);
            setUserPermissions([]);
            // Don't return early, ensure permissions are cleared
        }

        // Read permissions from cookie (Dynamic)
        const storedPermissions = Cookies.get(STORAGE_KEYS.PERMISSIONS);
        if (storedPermissions) {
            try {
                const parsed = JSON.parse(storedPermissions);
                setUserPermissions(parsed);
            } catch (e) {
                console.error("Failed to parse permissions cookie", e);
            }
        } else if (storedRole && ROLE_PERMISSIONS[storedRole]) {
            // Fallback to static config if no dynamic cookie
            setUserPermissions(ROLE_PERMISSIONS[storedRole]);
        }
    };

    useEffect(() => {
        refreshPermissions();
    }, []);

    const hasPermission = (permission: Permission): boolean => {
        if (!role) return false;

        // Use dynamically loaded permissions
        if (userPermissions.length > 0) {
            return userPermissions.includes(permission);
        }

        // Fallback to static
        const allowedPermissions = ROLE_PERMISSIONS[role];
        return allowedPermissions ? allowedPermissions.includes(permission) : false;
    };

    return (
        <PermissionContext.Provider value={{ role, hasPermission, refreshPermissions }}>
            {children}
        </PermissionContext.Provider>
    );
};

export const usePermission = () => {
    const context = useContext(PermissionContext);
    if (!context) {
        throw new Error("usePermission must be used within a PermissionProvider");
    }
    return context;
};
