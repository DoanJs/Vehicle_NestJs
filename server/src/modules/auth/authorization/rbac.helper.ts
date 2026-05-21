import { Permission } from './permission.enum';
import { Role } from './role.enum';
import { ROLE_PERMISSIONS } from './rbac.map';

export function buildPermissionsFromRoles(roles: Role[]): Permission[] {
  const permissionSet = new Set<Permission>();

  for (const role of roles) {
    const permissions = ROLE_PERMISSIONS[role] ?? [];
    for (const permission of permissions) {
      permissionSet.add(permission);
    }
  }

  return Array.from(permissionSet);
}