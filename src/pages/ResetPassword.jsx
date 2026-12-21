import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Loader2, ShieldCheck, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import './Login.css';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    const verifySession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) {
        setHasValidSession(Boolean(session));
        setCheckingSession(false);
      }
    };

    verifySession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || session) {
        setHasValidSession(true);
        setCheckingSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      alert('비밀번호는 8자 이상으로 입력해 주세요.');
      return;
    }

    if (password !== passwordConfirm) {
      alert('비밀번호가 일치하지 않습니다. 다시 한 번 확인해 주세요.');
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      // 새 비밀번호로 다시 로그인할 수 있도록 기존 복구 세션 정리
      await supabase.auth.signOut();
      alert('비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해 주세요.');
      navigate('/login', { replace: true });
    } catch (error) {
      alert(`비밀번호 변경 실패: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div
            className="auth-icon-circle"
            style={{
              background: hasValidSession ? '#10b981' : '#f59e0b',
              boxShadow: hasValidSession
                ? '0 8px 16px rgba(16, 185, 129, 0.3)'
                : '0 8px 16px rgba(245, 158, 11, 0.3)',
            }}
          >
            {hasValidSession ? <ShieldCheck size={26} /> : <AlertCircle size={26} />}
          </div>
          <h1>새 비밀번호 설정</h1>
          <p>
            {checkingSession
              ? '재설정 링크를 확인하고 있습니다...'
              : hasValidSession
              ? '앞으로 사용하실 새 비밀번호를 입력해 주세요.'
              : '비밀번호 재설정 링크가 만료되었거나 올바르지 않습니다.'}
          </p>
        </div>

        {checkingSession ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
            <Loader2 className="animate-spin" size={28} color="var(--primary-color)" />
          </div>
        ) : !hasValidSession ? (
          <div className="auth-form">
            <div className="auth-info-box" style={{ lineHeight: 1.6 }}>
              이메일로 받은 재설정 링크는 일정 시간이 지나면 만료됩니다. 아래 버튼에서 재설정 메일을 다시 요청해 주세요.
            </div>
            <button
              type="button"
              className="auth-submit-btn"
              onClick={() => navigate('/forgot-password')}
            >
              비밀번호 재설정 다시 요청하기
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleResetPassword} className="auth-form">
            <div className="form-group">
              <label>새 비밀번호</label>
              <div className="input-wrapper" style={{ position: 'relative' }}>
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="8자 이상 입력"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                  style={{ paddingRight: '45px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                  aria-label="비밀번호 표시 토글"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>새 비밀번호 확인</label>
              <div className="input-wrapper" style={{ position: 'relative' }}>
                <Lock size={18} className="input-icon" />
                <input
                  type={showPasswordConfirm ? 'text' : 'password'}
                  placeholder="비밀번호를 한 번 더 입력하세요"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  minLength={8}
                  required
                  style={{ paddingRight: '45px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                  aria-label="비밀번호 확인 표시 토글"
                >
                  {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : '비밀번호 변경 완료'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <Link to="/login" style={{ marginLeft: 0 }}>로그인 화면으로 이동</Link>
        </div>
      </div>

      <div className="auth-decoration">
        <div className="blob-1"></div>
        <div className="blob-2"></div>
      </div>
    </div>
  );
};

export default ResetPassword;
