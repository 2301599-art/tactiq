'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserPlus, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

const DEPARTMENTS = [
  'Department of Computer Science',
  'Department of Information Technology',
  'Department of Nursing',
  'Department of Civil Engineering',
  'Department of Mechanical Engineering',
  'Department of Business Administration',
  'Department of Accountancy',
  'Department of Education',
  'Department of Architecture',
  'Department of Fine Arts',
];

const DIVISIONS = ['CICT', 'CAS', 'COE', 'CBA', 'COED', 'CAF', 'COM'];

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'process_owner', department: '', division: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.'); return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.'); return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Registration failed.');
      else setSuccess(true);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gray-50)' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <CheckCircle size={40} color="#16a34a" />
        </div>
        <h2 style={{ fontSize: '1.5rem', color: 'var(--maroon-800)', marginBottom: '0.75rem' }}>Account Requested!</h2>
        <p style={{ color: 'var(--gray-500)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
          Your account request has been submitted. The IQAO Administrator will review and activate your account. You will be notified via email once approved.
        </p>
        <Link href="/login" className="btn-primary" style={{ textDecoration: 'none', padding: '0.75rem 2rem' }}>
          Back to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gray-50)', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: '520px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--maroon-700), var(--maroon-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.5rem' }}>🏛️</div>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--maroon-800)', marginBottom: '0.25rem' }}>Request Account Access</h2>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>Fill in your details and the IQAO will activate your account</p>
        </div>

        <div className="card">
          <div className="card-body">
            {error && (
              <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#991b1b', fontSize: '0.875rem' }}>
                <AlertCircle size={16} />{error}
              </div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="label">Full Name</label>
                <input className="input-field" placeholder="Your full name" value={form.name} onChange={(e: { target: { value: string; }; }) => set('name', e.target.value)} required />
              </div>
              <div>
                <label className="label">University Email</label>
                <input className="input-field" type="email" placeholder="yourname@university.edu.ph" value={form.email} onChange={(e: { target: { value: string; }; }) => set('email', e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Role</label>
                  <select className="select-field" value={form.role} onChange={(e: { target: { value: string; }; }) => set('role', e.target.value)} required>
                    <option value="process_owner">Process Owner</option>
                    <option value="division_chief">Division Chief</option>
                    <option value="iqao">IQAO</option>
                    <option value="president">President</option>
                  </select>
                </div>
                <div>
                  <label className="label">Division</label>
                  <select className="select-field" value={form.division} onChange={(e: { target: { value: string; }; }) => set('division', e.target.value)}>
                    <option value="">Select Division</option>
                    {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Department</label>
                <select className="select-field" value={form.department} onChange={(e: { target: { value: string; }; }) => set('department', e.target.value)} required>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input className="input-field" type={showPass ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={(e: { target: { value: string; }; }) => set('password', e.target.value)} style={{ paddingRight: '3rem' }} required />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input className="input-field" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={(e: { target: { value: string; }; }) => set('confirmPassword', e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', marginTop: '0.5rem' }} disabled={loading}>
                {loading ? <span className="spinner" /> : <UserPlus size={18} />}
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: '1.5rem' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: 'var(--maroon-700)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}