import { ROUTINE_NAME } from '../config'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routineDay } from '../lib/routine'
import { BottomSheet, Toast, TopBar } from '../components/common'
import { createPost, logEvent, clearDraft, editorDate, getDraft, getUser, mdPrefix, saveDraft, setPicked, type Draft } from '../store'
import { fileToDataURL, readTakenAt } from '../lib/photo'
import checkbox from '../assets/write/checkbox.svg'
import circleQuestion from '../assets/write/circle-question.svg'
import chevronUp from '../assets/write/chevron-up.svg'
import penGray from '../assets/write/pen-line-gray.svg'
import penBlue from '../assets/write/pen-line-blue.svg'
import imageGray from '../assets/write/image-gray.svg'
import imageBlue from '../assets/write/image-blue.svg'
import checkGray from '../assets/write/check-gray.svg'
import checkBlue from '../assets/write/check-blue.svg'
import textColor from '../assets/write/text-color.svg'
import bold from '../assets/write/bold.svg'
import underline from '../assets/write/underline.svg'
import italic from '../assets/write/italic.svg'
import alignLeft from '../assets/write/align-left.svg'
import imageIcon from '../assets/write/image.svg'
import paperclip from '../assets/write/paperclip.svg'
import line23 from '../assets/write/line23.svg'
import camera from '../assets/write/camera.svg'
import imageDark from '../assets/write/image-dark.svg'
import chevronRight from '../assets/write/chevron-right.svg'
import './Write.css'

const MIN_LEN = 15

// Figma 3471:54507 / 54614 / 50625 / 54712 (Write_main)
export default function Write() {
  const nav = useNavigate()
  const user = getUser()!
  const [draft, setDraft] = useState<Draft>(getDraft)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [sheet, setSheet] = useState(false)
  const [startedAt] = useState(Date.now())
  const fileRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    saveDraft(draft)
  }, [draft])
  useEffect(() => {
    const el = bodyRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }, [draft.body])

  const update = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }))
  const lenOk = draft.body.trim().length >= MIN_LEN
  const photoOk = !!draft.image
  const canSubmit = lenOk && photoOk
  const day = routineDay(Date.now())
  const defaultTitle = () => `${mdPrefix()} ${user.name}${day ? ` ${day}일차` : ''}`

  const onTitleFocus = () => {
    // Figma 주석: 제목 placeholder 활성화 시 날짜 자동 입력 (키패드로 수정 가능)
    // 작성을 시작하면 인증 방법을 접어 입력 공간을 확보 (Figma 54614 상태)
    update({ title: draft.title || defaultTitle() + ' ', methodOpen: false })
  }

  const back = () => {
    clearDraft()
    nav(-1)
  }

  const submit = async () => {
    if (!canSubmit || busy) return
    setBusy(true)
    setErr('')
    const title = draft.title.trim() || defaultTitle()
    try {
      const id = await createPost({ title, body: draft.body.trim(), image: draft.image!, source: draft.source ?? 'camera', takenAt: draft.takenAt })
      logEvent('post_created', { post_id: id, source: draft.source, body_length: draft.body.trim().length })
      clearDraft()
      nav(`/post/${id}?done=1`, { replace: true })
    } catch (e) {
      console.error(e)
      setErr('업로드에 실패했어요. 다시 시도해주세요.')
      setBusy(false)
    }
  }

  const pickAlbum = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const [src, time] = await Promise.all([fileToDataURL(file), readTakenAt(file)])
    setPicked({ src, time })
    logEvent('album_pick', { has_time: time != null })
    setSheet(false)
    nav('/upload')
  }

  return (
    <div className="write screen">
      {err && <Toast key={err}>{err}</Toast>}
      <TopBar
        title="프로그램 인증"
        onBack={back}
        right={
          <button className="topbar__action" disabled={!canSubmit || busy} onClick={submit}>
            {busy ? '올리는 중' : '완료'}
          </button>
        }
      />

      <div className="write__top">
        <div className="category">
          <div className="category__program">
            <div className="category__name">
              <span className="badge badge--category">한끗루틴</span>
              <span>{ROUTINE_NAME}</span>
            </div>
            <div className="category__date">
              <span>{editorDate(startedAt)}</span>
              <span>작성 중</span>
            </div>
          </div>
          <div className="category__scope">
            <span>공개 범위</span>
            <span className="category__check">
              <img src={checkbox} alt="" width={16} height={16} />
              참여자에게만 공개
            </span>
          </div>
        </div>
      </div>

      <div className="write__method">
        <div className="method">
          <button className="method__head" onClick={() => update({ methodOpen: !draft.methodOpen })} aria-expanded={draft.methodOpen}>
            <span className="method__title">
              <img src={circleQuestion} alt="" width={16} height={16} />
              인증 방법
            </span>
            <img src={chevronUp} alt="" width={16} height={16} style={{ transform: draft.methodOpen ? undefined : 'scaleY(-1)' }} />
          </button>
          {draft.methodOpen && (
            <ol className="method__body">
              <li>
                인증 글 제목 예시 : 12/13 현나 1일차
                <ul>
                  <li>날짜 / 닉네임 / n일차</li>
                </ul>
              </li>
              <li>
                모든 묵상 인증글에는 <b>타임스탬프(날짜, 시간 포함) 사진이 필수</b>입니다.
              </li>
              <li>
                묵상은 반드시 <b>밤 11시 30분 전까지</b> 인증해주세요.
              </li>
            </ol>
          )}
        </div>
      </div>

      <div className="conditions">
        <p className="conditions__label">인증 조건</p>
        <div className="conditions__row">
          <div className={`cond ${lenOk ? 'cond--on' : ''}`} onClick={() => bodyRef.current?.focus()}>
            <span className="cond__label">
              <img src={lenOk ? penBlue : penGray} alt="" width={16} height={16} />
              15자 이상 작성
            </span>
            <img src={lenOk ? checkBlue : checkGray} alt="" width={20} height={20} />
          </div>
          <button className={`cond ${photoOk ? 'cond--on' : ''}`} onClick={() => setSheet(true)}>
            <span className="cond__label">
              <img src={photoOk ? imageBlue : imageGray} alt="" width={16} height={16} />
              사진 업로드
            </span>
            <img src={photoOk ? checkBlue : checkGray} alt="" width={20} height={20} />
          </button>
        </div>
      </div>

      <div className="editor">
        <div className="editor__toolbar">
          <img src={textColor} alt="" />
          <img src={bold} alt="" />
          <img src={underline} alt="" />
          <img src={italic} alt="" />
          <span className="editor__color" />
          <img src={alignLeft} alt="" />
          <button aria-label="사진 추가" onClick={() => setSheet(true)}>
            <img src={imageIcon} alt="" />
          </button>
          <img src={paperclip} alt="" />
        </div>
        <img className="editor__line" src={line23} alt="" />
        <div className="editor__fields">
          <input
            className="editor__title"
            value={draft.title}
            onFocus={onTitleFocus}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={`${mdPrefix()} 제목을 입력하세요`}
          />
          <textarea
            ref={bodyRef}
            className="editor__body"
            rows={3}
            value={draft.body}
            onFocus={() => draft.methodOpen && update({ methodOpen: false })}
            onChange={(e) => update({ body: e.target.value })}
            placeholder="내용을 입력하세요. "
          />
          {draft.image && (
            <button className="editor__photo" onClick={() => setSheet(true)} aria-label="사진 변경">
              <img src={draft.image} alt="인증 사진" />
            </button>
          )}
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAlbum} />

      {sheet && (
        <BottomSheet onClose={() => setSheet(false)}>
          <div className="photo-sheet">
            <button className="photo-sheet__item photo-sheet__item--border" onClick={() => nav('/camera')}>
              <img src={camera} alt="" width={24} height={24} />
              <span>직접 촬영(타임 스탬프)</span>
              <img src={chevronRight} alt="" width={20} height={20} />
            </button>
            <button className="photo-sheet__item" onClick={() => fileRef.current?.click()}>
              <img src={imageDark} alt="" width={24} height={24} />
              <span>앨범에서 사진 선택</span>
              <img src={chevronRight} alt="" width={20} height={20} />
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  )
}
