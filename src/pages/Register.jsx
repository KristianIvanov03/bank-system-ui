import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import Input from '../components/Input';
import Button from '../components/Button';
import Select from '../components/Select';
import Alert from '../components/Alert';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    password: '',
    email: '',
    role: 'CLIENT',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await register(form);
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-lg">
            <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l9-4 9 4v2a18 18 0 01-9 3.5A18 18 0 013 8V6z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Bank System</h1>
          <p className="mt-1 text-sm text-gray-500">Create a new account</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-md border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Alert type="error" message={error} onClose={() => setError('')} />
            <Alert type="success" message={success} />

            <Input
              id="username"
              name="username"
              label="Username"
              placeholder="Choose a username"
              value={form.username}
              onChange={handleChange}
              required
              autoFocus
            />

            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              placeholder="Choose a password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <Select
              id="role"
              name="role"
              label="Role"
              value={form.role}
              onChange={handleChange}
              options={[
                { value: 'CLIENT', label: 'Client' },
                { value: 'EMPLOYEE', label: 'Employee' },
                { value: 'ADMIN', label: 'Admin' },
              ]}
            />

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Registering…' : 'Register'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
