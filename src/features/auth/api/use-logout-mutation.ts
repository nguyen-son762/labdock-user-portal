import { useMutation } from "@tanstack/react-query";

import { authService } from "./auth.service";

export function useLogoutMutation() {
  return useMutation({ mutationFn: authService.logout });
}
