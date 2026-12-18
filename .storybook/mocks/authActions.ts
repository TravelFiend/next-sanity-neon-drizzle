export type AuthMode = 'signup' | 'login' | 'resetPw';

const authAction = async () => ({
  success: true as const,
  message: 'Mocked action'
});

const logout = async () => {};

const oAuthLogin = async () => {};

export { authAction, logout, oAuthLogin };
