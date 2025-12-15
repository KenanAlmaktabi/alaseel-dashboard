import React, { useState } from 'react';
import './LoginForm.css';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function LoginForm() {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    password: ''
  });
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!credentials.email) {
      errors.email = 'البريد الإلكتروني مطلوب';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      errors.email = 'يرجى إدخال عنوان بريد إلكتروني صحيح';
      isValid = false;
    }

    if (!credentials.password) {
      errors.password = 'كلمة المرور مطلوبة';
      isValid = false;
    } else if (credentials.password.length < 8) {
      errors.password = 'يجب أن تكون كلمة المرور 8 أحرف على الأقل';
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }
    setLoading(true);
    try {
      const result = await login(credentials, rememberMe);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.');
      }
    } catch (err) {
      setError('حدث خطأ. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="login-container">
        <div className="welcome-section">
          <h1 className="welcome-title">Aseel</h1>
          <p className="welcome-subtitle">لوحة التحكم</p>
          <p className="welcome-message">مرحباً بك اليوم 👋</p>
        </div>
        <div className="wrapper">
          <h1>تسجيل الدخول</h1>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="input-box">
              <input
                  type="email"
                  name="email"
                  placeholder="البريد الإلكتروني"
                  value={credentials.email}
                  onChange={handleChange}
                  className={validationErrors.email ? 'error' : ''}
              />
              <PersonRoundedIcon className="icon" />
              {validationErrors.email && (
                  <span className="validation-error">{validationErrors.email}</span>
              )}
            </div>
            <div className="input-box">
              <input
                  type="password"
                  name="password"
                  placeholder="كلمة المرور"
                  value={credentials.password}
                  onChange={handleChange}
                  className={validationErrors.password ? 'error' : ''}
              />
              <LockRoundedIcon className="icon" />
              {validationErrors.password && (
                  <span className="validation-error">{validationErrors.password}</span>
              )}
            </div>
            <div className="remember-forgot">
           
              <a href="#">نسيت كلمة المرور؟</a>
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>
        </div>
      </div>
  );
}

export default LoginForm;