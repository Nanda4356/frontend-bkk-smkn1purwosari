
import Api from '@/api'

export interface AuthUser {
    id: number
    name: string
    email: string
    role: 'admin' | 'perusahaan' | 'alumni'
}

interface LoginResponse {
    message: string
    token: string
    user: AuthUser
}

export const login = async (
    email: string,
    password: string
): Promise<LoginResponse> => {
    const response = await Api.post<LoginResponse>('/login', {
        email,
        password,
    })

    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    return response.data
}

export const logout = async () => {
    try {
        await Api.post('/logout')
    } finally {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }
}

export const getMe = async (): Promise<AuthUser> => {
    const response = await Api.get('/me')
    return response.data.user
}
