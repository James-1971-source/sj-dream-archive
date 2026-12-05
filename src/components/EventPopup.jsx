import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import challengePoster from "../assets/dream_star_challenge_2nd.jpg";

export default function EventPopup() {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const STORAGE_KEY = "sj_event_popup_2nd_closed_date";
    // 한국 표준시 기준의 로컬 날짜 문자열 사용 (예: "2026. 12. 7.")
    const todayStr = new Date().toLocaleDateString("ko-KR");
    const lastClosed = localStorage.getItem(STORAGE_KEY);

    // 오늘 날짜로 닫은 기록이 없으면 팝업 표시
    if (lastClosed !== todayStr) {
      setVisible(true);
    }
  }, []);

  const handleDoNotShowToday = () => {
    const todayStr = new Date().toLocaleDateString("ko-KR");
    localStorage.setItem("sj_event_popup_2nd_closed_date", todayStr);
    setVisible(false);
  };

  const handleJustClose = () => {
    setVisible(false);
  };

  const handleGoUpload = () => {
    setVisible(false);
    navigate("/upload");
  };

  if (!visible) return null;

  return (
    <div style={styles.overlay} onClick={handleJustClose}>
      <div style={styles.popup} onClick={(e) => e.stopPropagation()}>
        {/* 우측 상단 닫기 버튼 */}
        <button
          type="button"
          onClick={handleJustClose}
          style={styles.closeIconButton}
          aria-label="팝업 닫기"
        >
          ✕
        </button>

        {/* 제2회 드림 스타 챌린지 포스터 이미지 */}
        <div style={styles.posterWrapper}>
          <img
            src={challengePoster}
            alt="2026 제2회 S&J드림스타챌린지 - 드림 스타 챌린지 (2026. 12. 07 ~ 12. 20) 사단법인 S&J희망나눔"
            style={styles.posterImage}
          />
        </div>

        {/* 하단 액션 및 닫기 영역 */}
        <div style={styles.footer}>
          <div style={styles.buttonRow}>
            <button
              type="button"
              onClick={handleGoUpload}
              style={styles.primaryButton}
            >
              ✨ 작품 등록하기
            </button>
            <button
              type="button"
              onClick={handleJustClose}
              style={styles.secondaryButton}
            >
              🎨 갤러리 보기
            </button>
          </div>

          <div style={styles.footerLinks}>
            <span onClick={handleDoNotShowToday} style={styles.footerLink}>
              오늘 하루 보지 않기
            </span>
            <span style={styles.footerDivider}>|</span>
            <span onClick={handleJustClose} style={styles.footerLink}>
              닫기
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.58)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "1rem",
  },
  popup: {
    position: "relative",
    background: "#ffffff",
    borderRadius: 20,
    maxWidth: 440,
    width: "100%",
    maxHeight: "92vh",
    overflowY: "auto",
    overflowX: "hidden",
    boxShadow: "0 12px 44px rgba(0, 0, 0, 0.24)",
    fontFamily: "'Inter', 'Noto Sans KR', sans-serif",
  },
  closeIconButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: "50%",
    border: "none",
    background: "rgba(29, 60, 120, 0.12)",
    color: "#1d3c78",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    lineHeight: 1,
  },
  posterWrapper: {
    width: "100%",
    background: "#f4f7fb",
  },
  posterImage: {
    width: "100%",
    height: "auto",
    display: "block",
  },
  footer: {
    padding: "14px 18px 16px",
    background: "#ffffff",
  },
  buttonRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
  },
  primaryButton: {
    width: "100%",
    padding: "11px 12px",
    background: "#1d3c78",
    color: "#ffffff",
    border: "none",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(29, 60, 120, 0.22)",
  },
  secondaryButton: {
    width: "100%",
    padding: "11px 12px",
    background: "#fdf0f7",
    color: "#c8327f",
    border: "1px solid #f4bfd9",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  footerLinks: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    fontSize: 12,
    color: "#777",
  },
  footerLink: {
    cursor: "pointer",
    textDecoration: "underline",
    userSelect: "none",
    fontWeight: 500,
  },
  footerDivider: {
    color: "#ddd",
    userSelect: "none",
  },
};
