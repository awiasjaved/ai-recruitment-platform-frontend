import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { loginUser } from '../../utils/api';
import { jwtDecode } from 'jwt-decode';
import Login from './Login';

jest.mock('../../context/AuthContext', () => ({
    useAuth: jest.fn()
}));

jest.mock('react-router-dom', () => ({
    Link: ({ children, ...props }) => <a {...props}>{children}</a>,
    useNavigate: jest.fn()
}), { virtual: true });

jest.mock('../../utils/api', () => ({
    loginUser: jest.fn()
}));

jest.mock('react-toastify', () => ({
    toast: {
        success: jest.fn()
    }
}));

jest.mock('jwt-decode', () => ({
    jwtDecode: jest.fn()
}));

const navigate = jest.fn();
const renderLogin = () => render(<Login />);

const enterCredentials = async () => {
    await userEvent.type(screen.getByPlaceholderText('apni@email.com'), 'person@example.com');
    await userEvent.type(screen.getByPlaceholderText('••••••••'), 'secret');
};

beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ login: jest.fn() });
    useNavigate.mockReturnValue(navigate);
});

afterEach(() => {
    jest.useRealTimers();
});

test('logs in, stores the decoded session, and redirects to the dashboard', async () => {
    jest.useFakeTimers();
    let resolveLogin;
    loginUser.mockReturnValue(new Promise((resolve) => {
        resolveLogin = resolve;
    }));
    const login = jest.fn();
    useAuth.mockReturnValue({ login });
    jwtDecode.mockReturnValue({ role: 'job_seeker' });

    renderLogin();
    await enterCredentials();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Login...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeDisabled();
    resolveLogin({ data: { token: 'valid-token' } });

    await waitFor(() => expect(login).toHaveBeenCalledWith('valid-token', { role: 'job_seeker' }));
    expect(toast.success).toHaveBeenCalledWith('Login Successfully!');
    act(() => {
        jest.advanceTimersByTime(500);
    });
    expect(navigate).toHaveBeenCalledWith('/seeker/dashboard');
});

test('shows the specific message for incorrect credentials and clears it when edited', async () => {
    loginUser.mockRejectedValue({ response: { status: 401 } });

    renderLogin();
    await enterCredentials();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Invalid email or password. Please try again.'
    );
    await userEvent.type(screen.getByPlaceholderText('••••••••'), '1');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('shows required-field validation without sending an API request', () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Email and password are required.');
    expect(loginUser).not.toHaveBeenCalled();
});

test('shows a friendly message when the login request has a network error', async () => {
    loginUser.mockRejectedValue({ request: {} });

    renderLogin();
    await enterCredentials();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Unable to connect. Please check your internet connection and try again.'
    );
});
