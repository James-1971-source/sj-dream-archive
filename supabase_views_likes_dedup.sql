-- ============================================================================
-- S&J 드림 아카이브: 조회수/좋아요 중복 방지 및 본인 조회수 제외 설정
-- ============================================================================
-- [적용 방법]
-- Supabase 대시보드 -> SQL Editor -> New query 에 아래 전체 SQL을 붙여넣고 Run 해주세요.
-- 여러 번 실행해도 안전하도록 작성되어 있습니다.

-- 1. 좋아요 기록 테이블 (작품당 1인 1회 제한)
CREATE TABLE IF NOT EXISTS public.work_likes (
  id BIGSERIAL PRIMARY KEY,
  work_id UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (work_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_work_likes_work_id ON public.work_likes(work_id);
CREATE INDEX IF NOT EXISTS idx_work_likes_user_id ON public.work_likes(user_id);

ALTER TABLE public.work_likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own likes" ON public.work_likes;
CREATE POLICY "Users can view their own likes"
  ON public.work_likes
  FOR SELECT
  USING (auth.uid() = user_id);

-- 2. 조회수 기록 테이블 (작품당 동일 사용자/방문자 1회 제한)
CREATE TABLE IF NOT EXISTS public.work_views (
  id BIGSERIAL PRIMARY KEY,
  work_id UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  viewer_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (work_id, viewer_key)
);

CREATE INDEX IF NOT EXISTS idx_work_views_work_id ON public.work_views(work_id);

ALTER TABLE public.work_views ENABLE ROW LEVEL SECURITY;
-- work_views는 아래 SECURITY DEFINER RPC 함수(record_work_view)를 통해서만 안전하게 기록됩니다.

-- 3. 조회수 기록 RPC 함수
--    - 작품 등록 본인(author_id = auth.uid())은 조회수 카운트 제외
--    - 로그인 사용자: user_id 기준 1회만 카운트 (다른 기기/브라우저에서도 중복 불가)
--    - 비로그인 방문자: 브라우저 고유 visitor_id 기준 1회만 카운트
CREATE OR REPLACE FUNCTION public.record_work_view(
  p_work_id UUID,
  p_visitor_id TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_author_id UUID;
  v_current_views INTEGER;
  v_viewer_key TEXT;
  v_inserted INTEGER := 0;
BEGIN
  SELECT author_id, COALESCE(views, 0)
    INTO v_author_id, v_current_views
    FROM public.works
   WHERE id = p_work_id;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  -- 작성자 본인이 자기 작품을 보는 경우 조회수를 증가시키지 않음
  IF v_uid IS NOT NULL AND v_author_id IS NOT NULL AND v_uid = v_author_id THEN
    RETURN v_current_views;
  END IF;

  -- 방문자 식별 키 생성 (로그인 유저 우선, 비로그인 시 visitor_id 사용)
  IF v_uid IS NOT NULL THEN
    v_viewer_key := 'user:' || v_uid::TEXT;
  ELSIF p_visitor_id IS NOT NULL AND LENGTH(TRIM(p_visitor_id)) > 0 THEN
    v_viewer_key := 'guest:' || TRIM(p_visitor_id);
  ELSE
    RETURN v_current_views;
  END IF;

  INSERT INTO public.work_views (work_id, viewer_key)
  VALUES (p_work_id, v_viewer_key)
  ON CONFLICT (work_id, viewer_key) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted > 0 THEN
    UPDATE public.works
       SET views = COALESCE(views, 0) + 1
     WHERE id = p_work_id
     RETURNING views INTO v_current_views;
  END IF;

  RETURN COALESCE(v_current_views, 0);
END;
$$;

GRANT EXECUTE ON FUNCTION public.record_work_view(UUID, TEXT) TO anon, authenticated;

-- 4. 좋아요 토글 RPC 함수 (유튜브 방식: 1인 1회, 재클릭 시 취소)
CREATE OR REPLACE FUNCTION public.toggle_work_like(
  p_work_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_deleted INTEGER := 0;
  v_inserted INTEGER := 0;
  v_new_likes INTEGER := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- 이미 좋아요를 눌렀다면 취소
  DELETE FROM public.work_likes
   WHERE work_id = p_work_id
     AND user_id = v_uid;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;

  IF v_deleted > 0 THEN
    UPDATE public.works
       SET likes = GREATEST(COALESCE(likes, 0) - 1, 0)
     WHERE id = p_work_id
     RETURNING likes INTO v_new_likes;

    RETURN jsonb_build_object(
      'liked', false,
      'likes', COALESCE(v_new_likes, 0)
    );
  ELSE
    -- 아직 좋아요를 누르지 않았다면 추가
    INSERT INTO public.work_likes (work_id, user_id)
    VALUES (p_work_id, v_uid)
    ON CONFLICT (work_id, user_id) DO NOTHING;

    GET DIAGNOSTICS v_inserted = ROW_COUNT;

    IF v_inserted > 0 THEN
      UPDATE public.works
         SET likes = COALESCE(likes, 0) + 1
       WHERE id = p_work_id
       RETURNING likes INTO v_new_likes;
    ELSE
      SELECT COALESCE(likes, 0)
        INTO v_new_likes
        FROM public.works
       WHERE id = p_work_id;
    END IF;

    RETURN jsonb_build_object(
      'liked', true,
      'likes', COALESCE(v_new_likes, 0)
    );
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.toggle_work_like(UUID) TO authenticated;
