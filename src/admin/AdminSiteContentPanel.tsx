import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { normalizeCookingBodyText, normalizeCookingRowVisible } from "../landing/cookingMethods.normalize";
import {
  PHOTO_GRID_COLS,
  PHOTO_GRID_ROWS,
  normalizeCells,
  normalizeRowVisible,
} from "../landing/photoGrid.normalize";
import type {
  CookingMethodRow,
  GallerySlide,
  NavItem,
  PhotoGridCell,
  SiteContent,
  ValueCard,
} from "../landing/siteContent.types";
import { useSiteContent } from "../landing/SiteContentContext";
import { clearDurubVisitorStorage } from "../landing/visitorCounter.storage";
import AdminDraggableSection from "./AdminDraggableSection";
import {
  loadAdminSectionOrder,
  normalizeAdminSectionOrder,
  reorderSectionIds,
  saveAdminSectionOrder,
} from "./adminPanelSectionOrder";
import CookingMethodRowEditor from "./CookingMethodRowEditor";
import ImageCropEditorBlock from "./ImageCropEditorBlock";
import PhotoGridSlotEditor from "./PhotoGridSlotEditor";

const PHOTO_GRID_ROW_LS = "seongji_photo_grid_row_visible";
const MAX_PHOTO_UPLOAD_BYTES = 900_000;
const COOKING_METHOD_ROWS = 6;

/** 관리자 이미지 넣기: 브라우저·파일명 모두 허용 */
const ACCEPT_IMAGE_ATTR = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

export type AdminPanelScope = "글이미지";

const lab: CSSProperties = {
  display: "block",
  fontSize: "0.8rem",
  color: "#3c5243",
  marginTop: "0.5rem",
  fontWeight: 600,
};
const inp: CSSProperties = {
  width: "100%",
  padding: "0.5rem 0.65rem",
  border: "1px solid rgba(27,48,34,0.2)",
  borderRadius: "6px",
  fontSize: "0.9rem",
  boxSizing: "border-box",
  marginTop: "0.25rem",
};
const ta: CSSProperties = { ...inp, minHeight: "4rem", resize: "vertical" as const };
const btn: CSSProperties = {
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "0.85rem",
  fontWeight: 600,
  padding: "0.45rem 0.9rem",
  background: "#1B3022",
  color: "#fff",
};
const btnSec: CSSProperties = { ...btn, background: "#e7e4da", color: "#3c5243" };

const titleBlue: CSSProperties = { color: "#2563eb", fontWeight: 700 };

function AdminCollapsibleSection({
  titleText,
  expanded,
  onToggle,
  children,
}: {
  titleText: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        marginBottom: "0.75rem",
        border: "1px solid rgba(37,99,235,0.22)",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          padding: "0.55rem 0.75rem",
          background: expanded ? "rgba(37,99,235,0.07)" : "rgba(37,99,235,0.04)",
          cursor: "pointer",
        }}
      >
        <span style={{ ...titleBlue, fontSize: "0.95rem", flex: "1 1 auto", textAlign: "left" }}>
          {titleText} {expanded ? "✕" : "▼"}
        </span>
        {expanded ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            style={{ ...btnSec, fontSize: "0.8rem", padding: "0.25rem 0.55rem", flex: "0 0 auto" }}
          >
            ✕ 창닫기
          </button>
        ) : null}
      </div>
      {expanded ? <div style={{ padding: "0.75rem 1rem 1rem" }}>{children}</div> : null}
    </div>
  );
}

type Props = {
  isActive: boolean;
  draft: SiteContent;
  setDraft: Dispatch<SetStateAction<SiteContent>>;
};

export default function AdminSiteContentPanel({
  isActive,
  draft,
  setDraft,
}: Props) {
  const { save, loading } = useSiteContent();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<"" | "ok" | "err">("");
  const [errText, setErrText] = useState("");
  const [visitorCounterResetAck, setVisitorCounterResetAck] = useState(false);
  const [openSection, setOpenSection] = useState<Record<string, boolean>>({});
  const [sectionOrder, setSectionOrder] = useState<string[]>(() => loadAdminSectionOrder());
  const wasActive = useRef(false);
  const visitorResetAckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleSec = (k: string) => setOpenSection((s) => ({ ...s, [k]: !s[k] }));
  const isSec = (k: string) => !!openSection[k];

  useEffect(() => {
    if (isActive && !wasActive.current) {
      setMsg("");
      setVisitorCounterResetAck(false);
    }
    wasActive.current = isActive;
  }, [isActive]);

  useEffect(() => {
    return () => {
      if (visitorResetAckTimer.current) clearTimeout(visitorResetAckTimer.current);
    };
  }, []);

  useEffect(() => {
    saveAdminSectionOrder(sectionOrder);
  }, [sectionOrder]);

  const onSave = async () => {
    setSaving(true);
    setMsg("");
    const r = await save(draft);
    setSaving(false);
    if (r.ok) {
      setDraft(structuredClone(r.content));
      setMsg("ok");
    } else {
      setMsg("err");
      setErrText(r.error ?? "저장 실패");
    }
  };

  const title = "📝 글.이미지 수정";

  const setPhotoGridCell = (idx: number, patch: Partial<PhotoGridCell>) => {
    setDraft((d) => {
      const cells = normalizeCells(d.photoGridSection.cells);
      cells[idx] = { ...cells[idx], ...patch };
      return { ...d, photoGridSection: { ...d.photoGridSection, cells } };
    });
  };

  const patchPhotoGridRowVisible = (index: number, checked: boolean) => {
    setDraft((d) => {
      const rv = normalizeRowVisible(d.photoGridSection.rowVisible);
      rv[index] = checked;
      try {
        localStorage.setItem(PHOTO_GRID_ROW_LS, JSON.stringify(rv));
      } catch {
        /* ignore */
      }
      return {
        ...d,
        photoGridSection: {
          ...d.photoGridSection,
          rowVisible: rv,
          cells: normalizeCells(d.photoGridSection.cells),
        },
      };
    });
  };

  const patchCookingRow = (index: number, patch: Partial<CookingMethodRow>) => {
    setDraft((d) => {
      const rows = Array.from({ length: COOKING_METHOD_ROWS }, (_, i) => ({
        imageUrl: d.cookingMethodsSection.rows[i]?.imageUrl ?? "",
        bodyText: normalizeCookingBodyText(d.cookingMethodsSection.rows[i]),
      }));
      rows[index] = { ...rows[index], ...patch };
      return {
        ...d,
        cookingMethodsSection: { ...d.cookingMethodsSection, rows },
      };
    });
  };

  const renderUnified = () => {
    const order = normalizeAdminSectionOrder(sectionOrder);
    const sectionNodes: Record<string, ReactNode> = {
      "header-top": (
      <AdminCollapsibleSection
        titleText="헤더(맨위 문구)"
        expanded={isSec("header-top")}
        onToggle={() => toggleSec("header-top")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          상단 바에 보이는 브랜드명과 전화번호 문구입니다.
        </p>
        <label style={lab}>브랜드 이름 (로고 옆)</label>
        <input
          style={inp}
          value={draft.header.brandTitle}
          onChange={(e) =>
            setDraft((d) => ({ ...d, header: { ...d.header, brandTitle: e.target.value } }))
          }
        />
        <label style={lab}>헤더 전화 표시 (예: 010-9338-2701)</label>
        <input
          style={inp}
          value={draft.header.headerPhoneDisplay}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              header: { ...d.header, headerPhoneDisplay: e.target.value },
            }))
          }
        />
        <label style={lab}>전화 연결용 숫자만 (tel:)</label>
        <input
          style={inp}
          value={draft.header.headerPhoneTelDigits}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              header: { ...d.header, headerPhoneTelDigits: e.target.value.replace(/\D/g, "") },
            }))
          }
        />
      </AdminCollapsibleSection>
      ),
      "header-nav": (
      <AdminCollapsibleSection
        titleText="메뉴 설정"
        expanded={isSec("header-nav")}
        onToggle={() => toggleSec("header-nav")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          각 줄마다 <strong>표시 이름</strong>과 <strong>링크</strong>를 넣습니다. (예: 표시 이름 <code style={{ background: "#eee", padding: "0 4px" }}>홈</code>, 링크{" "}
          <code style={{ background: "#eee", padding: "0 4px" }}>#hero</code>) 앵커는 <code style={{ background: "#eee", padding: "0 4px" }}>#섹션id</code>, 외부·관리자는{" "}
          <code style={{ background: "#eee", padding: "0 4px" }}>/admin</code> 형식입니다. 왼쪽 ⋮⋮을 드래그하면 메뉴 순서를 바꿀 수 있습니다.
        </p>
        {draft.header.navItems.map((item: NavItem, i: number) => (
          <AdminDraggableSection
            key={i}
            id={`nav-${i}`}
            onReorder={(dragId, dropId) => {
              const from = Number.parseInt(dragId.replace(/^nav-/, ""), 10);
              const to = Number.parseInt(dropId.replace(/^nav-/, ""), 10);
              if (Number.isNaN(from) || Number.isNaN(to)) return;
              setDraft((d) => {
                const navItems = [...d.header.navItems];
                const n = navItems.length;
                if (from < 0 || from >= n || to < 0 || to >= n || from === to) return d;
                const [removed] = navItems.splice(from, 1);
                navItems.splice(to, 0, removed);
                return { ...d, header: { ...d.header, navItems } };
              });
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto",
                gap: "0.5rem",
                alignItems: "end",
                marginBottom: "0.5rem",
              }}
            >
              <div>
                <label style={{ ...lab, marginTop: i === 0 ? "0" : "0.5rem" }}>표시 이름</label>
                <input
                  style={inp}
                  value={item.label}
                  onChange={(e) => {
                    const navItems = [...draft.header.navItems];
                    navItems[i] = { ...navItems[i], label: e.target.value };
                    setDraft((d) => ({
                      ...d,
                      header: { ...d.header, navItems },
                    }));
                  }}
                  placeholder="홈"
                />
              </div>
              <div>
                <label style={{ ...lab, marginTop: i === 0 ? "0" : "0.5rem" }}>링크 (href)</label>
                <input
                  style={inp}
                  value={item.href}
                  onChange={(e) => {
                    const navItems = [...draft.header.navItems];
                    navItems[i] = { ...navItems[i], href: e.target.value.trim() };
                    setDraft((d) => ({
                      ...d,
                      header: { ...d.header, navItems },
                    }));
                  }}
                  placeholder="#hero"
                />
              </div>
              <button
                type="button"
                style={{ ...btnSec, marginTop: "1.35rem", padding: "0.4rem 0.6rem", fontSize: "0.8rem" }}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    header: {
                      ...d.header,
                      navItems: d.header.navItems.filter((_, j) => j !== i),
                    },
                  }))
                }
              >
                삭제
              </button>
            </div>
          </AdminDraggableSection>
        ))}
        <button
          type="button"
          style={{ ...btnSec, marginTop: "0.35rem" }}
          onClick={() =>
            setDraft((d) => ({
              ...d,
              header: {
                ...d.header,
                navItems: [...d.header.navItems, { label: "새 메뉴", href: "#" }],
              },
            }))
          }
        >
          메뉴 추가
        </button>
      </AdminCollapsibleSection>
      ),
      "hero-typo": (
      <AdminCollapsibleSection
        titleText="💬 히어로(대표사진) & 문구"
        expanded={isSec("hero-typo")}
        onToggle={() => toggleSec("hero-typo")}
      >
        <p style={{ ...titleBlue, fontSize: "0.95rem", marginBottom: "0.5rem" }}>배경 이미지</p>
        <ImageCropEditorBlock
          titleLine="히어로 배경 — 16:9 미리보기·모서리로 영역 조정"
          imageUrl={draft.hero.backgroundImageUrl}
          onImageUrlChange={(url) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, backgroundImageUrl: url } }))
          }
          lab={lab}
          inp={inp}
          accept={ACCEPT_IMAGE_ATTR}
          maxBytes={MAX_PHOTO_UPLOAD_BYTES}
          onError={(msg) => {
            setMsg("err");
            setErrText(msg);
          }}
          showCaption={false}
        />
        <label style={lab}>히어로 배경 alt (접근성)</label>
        <input
          style={inp}
          value={draft.hero.backgroundImageAlt}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              hero: { ...d.hero, backgroundImageAlt: e.target.value },
            }))
          }
        />
        <hr style={{ margin: "1rem 0", borderColor: "rgba(27,48,34,0.1)" }} />
        <p style={{ ...titleBlue, fontSize: "0.95rem", marginBottom: "0.5rem" }}>문구 수정</p>
        <label style={lab}>히어로 제목 문구 (큰 글자)</label>
        <textarea
          style={{ ...ta, minHeight: "4rem" }}
          value={draft.hero.headline}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, headline: e.target.value } }))
          }
        />
        <label style={lab}>히어로 부제 문구</label>
        <textarea
          style={{ ...ta, minHeight: "4rem" }}
          value={draft.hero.subheadline}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, subheadline: e.target.value } }))
          }
        />
        <hr style={{ margin: "1rem 0", borderColor: "rgba(27,48,34,0.1)" }} />
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          아래는 <strong>글꼴·크기·색</strong>만 적용됩니다. 값은 CSS 그대로 넣습니다.
        </p>
        <p style={{ fontWeight: 600, color: "#1B3022", fontSize: "0.82rem", marginBottom: "0.35rem" }}>
          히어로 제목 (h1)
        </p>
        <label style={lab}>글꼴 (font-family)</label>
        <textarea
          style={{ ...ta, minHeight: "2.75rem", fontFamily: "monospace", fontSize: "0.8rem" }}
          value={draft.hero.headlineFontFamily}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, headlineFontFamily: e.target.value } }))
          }
        />
        <label style={lab}>크기 (font-size)</label>
        <input
          style={inp}
          value={draft.hero.headlineFontSize}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, headlineFontSize: e.target.value } }))
          }
        />
        <label style={lab}>색 (color)</label>
        <input
          style={inp}
          value={draft.hero.headlineColor}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, headlineColor: e.target.value } }))
          }
        />
        <p style={{ fontWeight: 600, color: "#1B3022", fontSize: "0.82rem", margin: "0.85rem 0 0.35rem" }}>
          히어로 부제
        </p>
        <label style={lab}>글꼴 (font-family)</label>
        <textarea
          style={{ ...ta, minHeight: "2.75rem", fontFamily: "monospace", fontSize: "0.8rem" }}
          value={draft.hero.subheadlineFontFamily}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, subheadlineFontFamily: e.target.value } }))
          }
        />
        <label style={lab}>크기 (font-size)</label>
        <input
          style={inp}
          value={draft.hero.subheadlineFontSize}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, subheadlineFontSize: e.target.value } }))
          }
        />
        <label style={lab}>색 (color)</label>
        <input
          style={inp}
          value={draft.hero.subheadlineColor}
          onChange={(e) =>
            setDraft((d) => ({ ...d, hero: { ...d.hero, subheadlineColor: e.target.value } }))
          }
        />
      </AdminCollapsibleSection>
      ),
      "trust-bar": (
      <AdminCollapsibleSection
        titleText="트러스트바(우에서 좌로 흐르는 문구)"
        expanded={isSec("trust-bar")}
        onToggle={() => toggleSec("trust-bar")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          문장을 한 줄로 이어서 적어도 됩니다. 저장 후 상단 티커에 우→좌로 흐릅니다.
        </p>
        <label style={lab}>트러스트 문구</label>
        <textarea
          style={{ ...ta, minHeight: "5rem" }}
          value={draft.trustBar.tickerText}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              trustBar: { tickerText: e.target.value },
            }))
          }
          placeholder="예: 오늘 수확 47건 · 리뷰 4.9 · 산지직송 …"
        />
      </AdminCollapsibleSection>
      ),
      "photo-grid": (
      <AdminCollapsibleSection
        titleText="📸 갤러리 사진 1~10행 공개 설정하기"
        expanded={isSec("photo-grid")}
        onToggle={() => toggleSec("photo-grid")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "1rem", lineHeight: 1.5 }}>
          2열×10행(20칸). 행 공개는 체크박스로 제어하며, 변경 시 이 브라우저{" "}
          <code style={{ background: "#eee", padding: "0 4px" }}>localStorage</code>에도 저장됩니다. 이미지는 URL
          입력 또는 작은 파일 업로드(약 900KB 이하 권장)로 넣을 수 있습니다.
        </p>
        <label style={lab}>그리드 섹션 제목 (비우면 고객 화면에서 제목 미표시)</label>
        <input
          style={inp}
          value={draft.photoGridSection.sectionTitle}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              photoGridSection: { ...d.photoGridSection, sectionTitle: e.target.value },
            }))
          }
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
            gap: "0.5rem 1rem",
            marginTop: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          {Array.from({ length: PHOTO_GRID_ROWS }, (_, row) => (
            <label
              key={row}
              style={{ ...lab, display: "flex", alignItems: "center", gap: "0.4rem", marginTop: 0 }}
            >
              <input
                type="checkbox"
                checked={normalizeRowVisible(draft.photoGridSection.rowVisible)[row]}
                onChange={(e) => patchPhotoGridRowVisible(row, e.target.checked)}
              />
              {row + 1}행 사진 공개
            </label>
          ))}
        </div>
      </AdminCollapsibleSection>
      ),
      "photo-grid-edit": (
      <AdminCollapsibleSection
        titleText="📸 갤러리 사진 1~10행 수정하기"
        expanded={isSec("photo-grid-edit")}
        onToggle={() => toggleSec("photo-grid-edit")}
      >
        {Array.from({ length: PHOTO_GRID_ROWS }, (_, row) => (
          <AdminCollapsibleSection
            key={row}
            titleText={`${row + 1}행 사진`}
            expanded={isSec(`photo-r${row}`)}
            onToggle={() => toggleSec(`photo-r${row}`)}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "1rem",
              }}
            >
              {Array.from({ length: PHOTO_GRID_COLS }, (_, col) => {
                const idx = row * PHOTO_GRID_COLS + col;
                const cell = normalizeCells(draft.photoGridSection.cells)[idx];
                return (
                  <PhotoGridSlotEditor
                    key={idx}
                    slotIndex={idx}
                    cell={cell}
                    lab={lab}
                    inp={inp}
                    accept={ACCEPT_IMAGE_ATTR}
                    maxBytes={MAX_PHOTO_UPLOAD_BYTES}
                    onPatch={(patch) => setPhotoGridCell(idx, patch)}
                    onError={(msg) => {
                      setMsg("err");
                      setErrText(msg);
                    }}
                  />
                );
              })}
            </div>
          </AdminCollapsibleSection>
        ))}
      </AdminCollapsibleSection>
      ),
      "value-section": (
      <AdminCollapsibleSection
        titleText="프리미엄 생산 배송 체계"
        expanded={isSec("value-section")}
        onToggle={() => toggleSec("value-section")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          고객 화면에서 상품·포토 그리드와 상품 목록 사이에 나오는 3열 카드 섹션입니다.
        </p>
        <label style={lab}>섹션 제목</label>
        <input
          style={inp}
          value={draft.valueSection.sectionTitle}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              valueSection: { ...d.valueSection, sectionTitle: e.target.value },
            }))
          }
        />
        {draft.valueSection.cards.map((card: ValueCard, i: number) => (
          <div
            key={i}
            style={{
              marginTop: "0.75rem",
              paddingTop: "0.75rem",
              borderTop: i === 0 ? "none" : "1px solid rgba(27,48,34,0.08)",
            }}
          >
            <label style={lab}>카드 {i + 1} 제목</label>
            <input
              style={inp}
              value={card.title}
              onChange={(e) => {
                const cards = [...draft.valueSection.cards];
                cards[i] = { ...cards[i], title: e.target.value };
                setDraft((d) => ({
                  ...d,
                  valueSection: { ...d.valueSection, cards },
                }));
              }}
            />
            <label style={lab}>카드 {i + 1} 설명</label>
            <textarea
              style={ta}
              value={card.description}
              onChange={(e) => {
                const cards = [...draft.valueSection.cards];
                cards[i] = { ...cards[i], description: e.target.value };
                setDraft((d) => ({
                  ...d,
                  valueSection: { ...d.valueSection, cards },
                }));
              }}
            />
            <button
              type="button"
              style={{ ...btnSec, marginTop: "0.35rem" }}
              onClick={() =>
                setDraft((d) => {
                  const next = d.valueSection.cards.filter((_, j) => j !== i);
                  return {
                    ...d,
                    valueSection: {
                      ...d.valueSection,
                      cards:
                        next.length > 0
                          ? next
                          : [{ title: "", description: "" }],
                    },
                  };
                })
              }
            >
              이 카드 삭제
            </button>
          </div>
        ))}
        <button
          type="button"
          style={{ ...btnSec, marginTop: "0.75rem" }}
          onClick={() =>
            setDraft((d) => ({
              ...d,
              valueSection: {
                ...d.valueSection,
                cards: [...d.valueSection.cards, { title: "", description: "" }],
              },
            }))
          }
        >
          카드 추가
        </button>
      </AdminCollapsibleSection>
      ),
      "products-1-6-images": (
      <AdminCollapsibleSection
        titleText="📦 1~6번 상품 이미지(수정)"
        expanded={isSec("products-1-6-images")}
        onToggle={() => toggleSec("products-1-6-images")}
      >
        {Array.from({ length: 6 }, (_, idx) => {
          const n = idx + 1;
          const secKey = `product-${n}-image`;
          return (
            <AdminCollapsibleSection
              key={secKey}
              titleText={`${n}번 상품 이미지`}
              expanded={isSec(secKey)}
              onToggle={() => toggleSec(secKey)}
            >
              <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
                홈 상품 안내의 {n}번 카드 이미지입니다. 모서리·꼭지점으로 영역을 조정할 수 있으며, 미리보기에 바로 반영됩니다.
              </p>
              {draft.productsSection.products[idx] ? (
                <ImageCropEditorBlock
                  titleLine={`${n}번 상품 — 업로드·1:1(350×350) 미리보기·정사각 영역 조정 (확대·축소)`}
                  previewMode="product-1x1"
                  imageUrl={draft.productsSection.products[idx].imageUrl ?? ""}
                  onImageUrlChange={(url) => {
                    const products = [...draft.productsSection.products];
                    products[idx] = { ...products[idx], imageUrl: url || undefined };
                    setDraft((d) => ({
                      ...d,
                      productsSection: { ...d.productsSection, products },
                    }));
                  }}
                  lab={lab}
                  inp={inp}
                  accept={ACCEPT_IMAGE_ATTR}
                  maxBytes={MAX_PHOTO_UPLOAD_BYTES}
                  onError={(msg) => {
                    setMsg("err");
                    setErrText(msg);
                  }}
                  showCaption={false}
                />
              ) : (
                <p style={{ color: "#3c5243", fontSize: "0.9rem" }}>
                  {n}번 상품이 없습니다. 「상품 내역」에서 상품을 추가하세요.
                </p>
              )}
            </AdminCollapsibleSection>
          );
        })}
      </AdminCollapsibleSection>
      ),
      "products-all": (
      <AdminCollapsibleSection
        titleText="📦 1~6번 상품 내용(수정)"
        expanded={isSec("products-all")}
        onToggle={() => toggleSec("products-all")}
      >
        <label style={lab}>섹션 제목</label>
      <input
        style={inp}
        value={draft.productsSection.sectionTitle}
        onChange={(e) =>
          setDraft((d) => ({
            ...d,
            productsSection: { ...d.productsSection, sectionTitle: e.target.value },
          }))
        }
      />
      <label style={lab}>섹션 부제</label>
      <textarea
        style={ta}
        value={draft.productsSection.sectionSubtitle}
        onChange={(e) =>
          setDraft((d) => ({
            ...d,
            productsSection: { ...d.productsSection, sectionSubtitle: e.target.value },
          }))
        }
      />
      <label style={lab}>긴급 배지 글자</label>
      <input
        style={inp}
        value={draft.productsSection.urgentBadgeText}
        onChange={(e) =>
          setDraft((d) => ({
            ...d,
            productsSection: { ...d.productsSection, urgentBadgeText: e.target.value },
          }))
        }
      />
      {draft.productsSection.products.map((p, i) => (
        <AdminCollapsibleSection
          key={p.id}
          titleText={`${i + 1}번 상품 (ID: ${p.id})`}
          expanded={isSec(`product-${p.id}`)}
          onToggle={() => toggleSec(`product-${p.id}`)}
        >
          {i <= 5 ? (
            <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
              {i + 1}번 상품 이미지는 위 「{i + 1}번 상품 이미지」에서 편집합니다.
            </p>
          ) : (
            <ImageCropEditorBlock
              key={`prod-img-${p.id}`}
              titleLine={`${i + 1}번 상품 이미지 — 16:9 미리보기·모서리로 영역 조정`}
              imageUrl={p.imageUrl ?? ""}
              onImageUrlChange={(url) => {
                const products = [...draft.productsSection.products];
                products[i] = { ...products[i], imageUrl: url || undefined };
                setDraft((d) => ({
                  ...d,
                  productsSection: { ...d.productsSection, products },
                }));
              }}
              lab={lab}
              inp={inp}
              accept={ACCEPT_IMAGE_ATTR}
              maxBytes={MAX_PHOTO_UPLOAD_BYTES}
              onError={(msg) => {
                setMsg("err");
                setErrText(msg);
              }}
              showCaption={false}
            />
          )}
          <label style={lab}>이름</label>
          <input
            style={inp}
            value={p.name}
            onChange={(e) => {
              const products = [...draft.productsSection.products];
              products[i] = { ...products[i], name: e.target.value };
              setDraft((d) => ({
                ...d,
                productsSection: { ...d.productsSection, products },
              }));
            }}
          />
          <label style={lab}>한 줄 설명</label>
          <input
            style={inp}
            value={p.summary}
            onChange={(e) => {
              const products = [...draft.productsSection.products];
              products[i] = { ...products[i], summary: e.target.value };
              setDraft((d) => ({
                ...d,
                productsSection: { ...d.productsSection, products },
              }));
            }}
          />
          <label style={lab}>가격 (원)</label>
          <input
            style={inp}
            type="number"
            min={0}
            value={p.priceKrw}
            onChange={(e) => {
              const products = [...draft.productsSection.products];
              products[i] = {
                ...products[i],
                priceKrw: Math.max(0, parseInt(e.target.value, 10) || 0),
              };
              setDraft((d) => ({
                ...d,
                productsSection: { ...d.productsSection, products },
              }));
            }}
          />
          <label style={lab}>단위</label>
          <input
            style={inp}
            value={p.unitLabel}
            onChange={(e) => {
              const products = [...draft.productsSection.products];
              products[i] = { ...products[i], unitLabel: e.target.value };
              setDraft((d) => ({
                ...d,
                productsSection: { ...d.productsSection, products },
              }));
            }}
          />
          <label style={{ ...lab, display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="checkbox"
              checked={p.isUrgent}
              onChange={(e) => {
                const products = [...draft.productsSection.products];
                products[i] = { ...products[i], isUrgent: e.target.checked };
                setDraft((d) => ({
                  ...d,
                  productsSection: { ...d.productsSection, products },
                }));
              }}
            />
            긴급 배지
          </label>
          <button
            type="button"
            style={{ ...btnSec, marginTop: "0.5rem" }}
            onClick={() => {
              const products = draft.productsSection.products.filter((_, j) => j !== i);
              setDraft((d) => ({
                ...d,
                productsSection: {
                  ...d.productsSection,
                  products:
                    products.length > 0
                      ? products
                      : [
                          {
                            id: "p-new",
                            category: "fresh",
                            name: "",
                            summary: "",
                            priceKrw: 0,
                            unitLabel: "",
                            isUrgent: false,
                          },
                        ],
                },
              }));
            }}
          >
            상품 삭제
          </button>
        </AdminCollapsibleSection>
      ))}
      <button
        type="button"
        style={{ ...btnSec, marginTop: "0.75rem" }}
        onClick={() => {
          const id = `p${Date.now()}`;
          setDraft((d) => ({
            ...d,
            productsSection: {
              ...d.productsSection,
              products: [
                ...d.productsSection.products,
                {
                  id,
                  category: "fresh",
                  name: "",
                  summary: "",
                  priceKrw: 0,
                  unitLabel: "",
                  isUrgent: false,
                },
              ],
            },
          }));
        }}
      >
        상품 추가
      </button>
      </AdminCollapsibleSection>
      ),
      "ship-all": (
      <AdminCollapsibleSection
        titleText="📦 배송 내용"
        expanded={isSec("ship-all")}
        onToggle={() => toggleSec("ship-all")}
      >
        <label style={lab}>배송 섹션 제목</label>
        <input
          style={inp}
          value={draft.shippingSection.sectionTitle}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              shippingSection: { ...d.shippingSection, sectionTitle: e.target.value },
            }))
          }
        />
        <ImageCropEditorBlock
          titleLine="배송 차량·안내 이미지 — 16:9 미리보기·모서리로 영역 조정"
          imageUrl={draft.shippingSection.imageUrl}
          onImageUrlChange={(url) =>
            setDraft((d) => ({
              ...d,
              shippingSection: { ...d.shippingSection, imageUrl: url },
            }))
          }
          lab={lab}
          inp={inp}
          accept={ACCEPT_IMAGE_ATTR}
          maxBytes={MAX_PHOTO_UPLOAD_BYTES}
          onError={(msg) => {
            setMsg("err");
            setErrText(msg);
          }}
          showCaption={false}
        />
        <label style={lab}>이미지 alt</label>
        <input
          style={inp}
          value={draft.shippingSection.imageAlt}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              shippingSection: { ...d.shippingSection, imageAlt: e.target.value },
            }))
          }
        />
        <label style={lab}>배송 안내 본문</label>
        <textarea
          style={ta}
          value={draft.shippingSection.body}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              shippingSection: { ...d.shippingSection, body: e.target.value },
            }))
          }
        />
        <hr style={{ margin: "1rem 0", borderColor: "rgba(27,48,34,0.1)" }} />
        <p style={{ fontSize: "0.82rem", color: "#3c5243", marginBottom: "0.35rem" }}>배송비 규칙 (참고)</p>
        <label style={lab}>무료 배송 기준 (원)</label>
        <input
          style={inp}
          type="number"
          min={0}
          value={draft.deliveryRules.freeShippingThresholdKrw}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              deliveryRules: {
                ...d.deliveryRules,
                freeShippingThresholdKrw: Math.max(0, parseInt(e.target.value, 10) || 0),
              },
            }))
          }
        />
        <label style={lab}>기준 미만 배송비 (원)</label>
        <input
          style={inp}
          type="number"
          min={0}
          value={draft.deliveryRules.deliveryFeeKrw}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              deliveryRules: {
                ...d.deliveryRules,
                deliveryFeeKrw: Math.max(0, parseInt(e.target.value, 10) || 0),
              },
            }))
          }
        />
      </AdminCollapsibleSection>
      ),
      "gallery-slideshow-wrap": (
      <div id="admin-sec-gallery-slideshow">
        <AdminCollapsibleSection
          titleText="사진 슬라이드쇼"
          expanded={isSec("gallery-slideshow")}
          onToggle={() => toggleSec("gallery-slideshow")}
        >
          <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
            메인 화면에서 배송 안내 다음, 오시는 길 이전에 표시되는 두 열 사진 슬라이드입니다. 아래 제목은 히어로 아래 포토 그리드 블록 상단 제목과 동일합니다.
          </p>
          <label
            style={{
              ...lab,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
              marginBottom: "0.75rem",
            }}
          >
            <input
              type="checkbox"
              checked={draft.gallerySection.visible !== false}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  gallerySection: { ...d.gallerySection, visible: e.target.checked },
                }))
              }
            />
            사진 슬라이드쇼 공개 설정하기
          </label>
          <label style={lab}>섹션 제목 (포토 그리드 상단과 공통)</label>
          <input
            style={inp}
            value={draft.gallerySection.sectionTitle}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                gallerySection: { ...d.gallerySection, sectionTitle: e.target.value },
              }))
            }
          />
          {(["left", "right"] as const).map((side) => (
            <div key={side} style={{ marginTop: "1rem" }}>
              <p style={{ ...lab, marginTop: 0, marginBottom: "0.35rem" }}>
                {side === "left" ? "왼쪽 열" : "오른쪽 열"}
              </p>
              {draft.gallerySection[side].images.map((slide: GallerySlide, i: number) => (
                <div
                  key={`${side}-${i}`}
                  style={{
                    marginBottom: "0.75rem",
                    paddingBottom: "0.75rem",
                    borderBottom: "1px solid rgba(27,48,34,0.08)",
                  }}
                >
                  <ImageCropEditorBlock
                    titleLine={`${side === "left" ? "왼쪽" : "오른쪽"} 슬라이드 ${i + 1} — 16:9 미리보기·모서리로 영역 조정`}
                    imageUrl={slide.url}
                    onImageUrlChange={(url) =>
                      setDraft((d) => {
                        const images = [...d.gallerySection[side].images];
                        images[i] = { ...images[i], url };
                        return {
                          ...d,
                          gallerySection: {
                            ...d.gallerySection,
                            [side]: { images },
                          },
                        };
                      })
                    }
                    lab={lab}
                    inp={inp}
                    accept={ACCEPT_IMAGE_ATTR}
                    maxBytes={MAX_PHOTO_UPLOAD_BYTES}
                    onError={(msg) => {
                      setMsg("err");
                      setErrText(msg);
                    }}
                    showCaption={false}
                  />
                  <label style={lab}>이미지 설명 (alt)</label>
                  <input
                    style={inp}
                    value={slide.alt}
                    onChange={(e) =>
                      setDraft((d) => {
                        const images = [...d.gallerySection[side].images];
                        images[i] = { ...images[i], alt: e.target.value };
                        return {
                          ...d,
                          gallerySection: {
                            ...d.gallerySection,
                            [side]: { images },
                          },
                        };
                      })
                    }
                  />
                  <button
                    type="button"
                    style={{ ...btnSec, marginTop: "0.35rem" }}
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        gallerySection: {
                          ...d.gallerySection,
                          [side]: {
                            images: d.gallerySection[side].images.filter((_, j) => j !== i),
                          },
                        },
                      }))
                    }
                  >
                    이 슬라이드 삭제
                  </button>
                </div>
              ))}
              <button
                type="button"
                style={btnSec}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    gallerySection: {
                      ...d.gallerySection,
                      [side]: {
                        images: [...d.gallerySection[side].images, { url: "", alt: "" }],
                      },
                    },
                  }))
                }
              >
                {side === "left" ? "왼쪽" : "오른쪽"} 슬라이드 추가
              </button>
            </div>
          ))}
        </AdminCollapsibleSection>
      </div>
      ),
      "cooking-methods-wrap": (
      <div id="admin-sec-cooking-methods">
        <AdminCollapsibleSection
          titleText="맛있는 조리 방법 1~6행 공개 설정하기"
          expanded={isSec("cooking-methods-visibility")}
          onToggle={() => toggleSec("cooking-methods-visibility")}
        >
          <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
            체크한 행만 고객 화면에 표시됩니다. 모두 해제하면 조리 방법 블록 전체가 보이지 않습니다.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: "0.5rem 1rem",
              marginBottom: "0.75rem",
            }}
          >
            {Array.from({ length: COOKING_METHOD_ROWS }, (_, i) => (
              <label
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  color: "#3c5243",
                  fontWeight: 600,
                }}
              >
                <input
                  type="checkbox"
                  checked={normalizeCookingRowVisible(draft.cookingMethodsSection.rowVisible)[i]}
                  onChange={(e) =>
                    setDraft((d) => {
                      const rv = [...normalizeCookingRowVisible(d.cookingMethodsSection.rowVisible)];
                      rv[i] = e.target.checked;
                      return {
                        ...d,
                        cookingMethodsSection: {
                          ...d.cookingMethodsSection,
                          rowVisible: rv,
                        },
                      };
                    })
                  }
                />
                {i + 1}행 공개
              </label>
            ))}
          </div>
          <label style={lab}>섹션 제목</label>
          <input
            style={inp}
            value={draft.cookingMethodsSection.sectionTitle}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                cookingMethodsSection: {
                  ...d.cookingMethodsSection,
                  sectionTitle: e.target.value,
                },
              }))
            }
          />
        </AdminCollapsibleSection>

        <AdminCollapsibleSection
          titleText="1~6행 맛있는 조리방법(수정)"
          expanded={isSec("cooking-methods-edit")}
          onToggle={() => toggleSec("cooking-methods-edit")}
        >
          {Array.from({ length: COOKING_METHOD_ROWS }, (_, row) => {
            const rowData: CookingMethodRow = {
              imageUrl: draft.cookingMethodsSection.rows[row]?.imageUrl ?? "",
              bodyText: normalizeCookingBodyText(draft.cookingMethodsSection.rows[row]),
            };
            return (
              <AdminCollapsibleSection
                key={row}
                titleText={`${row + 1}행`}
                expanded={isSec(`cooking-r${row}`)}
                onToggle={() => toggleSec(`cooking-r${row}`)}
              >
                <CookingMethodRowEditor
                  row={rowData}
                  lab={lab}
                  inp={inp}
                  ta={ta}
                  maxBytes={MAX_PHOTO_UPLOAD_BYTES}
                  onPatch={(patch) => patchCookingRow(row, patch)}
                  onError={(msg) => {
                    setMsg("err");
                    setErrText(msg);
                  }}
                />
              </AdminCollapsibleSection>
            );
          })}
        </AdminCollapsibleSection>
      </div>
      ),
      "location-wrap": (
      <div id="admin-sec-location">
        <AdminCollapsibleSection
          titleText="📍 오시는 길 지도"
          expanded={isSec("loc-all")}
          onToggle={() => toggleSec("loc-all")}
        >
          <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
            지도 이미지·캡션을 설정합니다.{" "}
            <code style={{ background: "#eee", padding: "0 4px" }}>public/images/지도.webp</code> (또는 .jpg) — URL은{" "}
            <code style={{ background: "#eee", padding: "0 4px" }}>/images/지도.webp</code>
          </p>
          <label style={lab}>오시는 길 섹션 제목</label>
          <input
            style={inp}
            value={draft.locationSection.sectionTitle}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, sectionTitle: e.target.value },
              }))
            }
          />
          <ImageCropEditorBlock
            titleLine="상세지도 — 16:9 미리보기·모서리로 영역 조정"
            imageUrl={draft.locationSection.detailMapUrl}
            onImageUrlChange={(url) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, detailMapUrl: url },
              }))
            }
            lab={lab}
            inp={inp}
            accept={ACCEPT_IMAGE_ATTR}
            maxBytes={MAX_PHOTO_UPLOAD_BYTES}
            onError={(msg) => {
              setMsg("err");
              setErrText(msg);
            }}
            showCaption={false}
          />
          <label style={lab}>상세지도 alt</label>
          <input
            style={inp}
            value={draft.locationSection.detailMapAlt}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, detailMapAlt: e.target.value },
              }))
            }
          />
          <label style={lab}>상세지도 캡션</label>
          <input
            style={inp}
            value={draft.locationSection.detailCaption}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, detailCaption: e.target.value },
              }))
            }
          />
          <ImageCropEditorBlock
            titleLine="항공지도 — 16:9 미리보기·모서리로 영역 조정"
            imageUrl={draft.locationSection.aerialMapUrl}
            onImageUrlChange={(url) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, aerialMapUrl: url },
              }))
            }
            lab={lab}
            inp={inp}
            accept={ACCEPT_IMAGE_ATTR}
            maxBytes={MAX_PHOTO_UPLOAD_BYTES}
            onError={(msg) => {
              setMsg("err");
              setErrText(msg);
            }}
            showCaption={false}
          />
          <label style={lab}>항공지도 alt</label>
          <input
            style={inp}
            value={draft.locationSection.aerialMapAlt}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, aerialMapAlt: e.target.value },
              }))
            }
          />
          <label style={lab}>항공지도 캡션</label>
          <input
            style={inp}
            value={draft.locationSection.aerialCaption}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                locationSection: { ...d.locationSection, aerialCaption: e.target.value },
              }))
            }
          />
        </AdminCollapsibleSection>
      </div>
      ),
      "footer-edit": (
      <AdminCollapsibleSection
        titleText="푸터(맨밑글자들)"
        expanded={isSec("footer-edit")}
        onToggle={() => toggleSec("footer-edit")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          고객 화면 맨 아래 푸터에 표시되는 문구입니다. 저작권 줄에는{" "}
          <code style={{ background: "#eee", padding: "0 4px" }}>{"{년도}"}</code>를 넣으면 현재 연도로 바뀝니다.
        </p>
        <label style={lab}>브랜드명</label>
        <input
          style={inp}
          value={draft.footer.brandTitle}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              footer: { ...d.footer, brandTitle: e.target.value },
            }))
          }
        />
        <label style={lab}>태그라인</label>
        <input
          style={inp}
          value={draft.footer.tagline}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              footer: { ...d.footer, tagline: e.target.value },
            }))
          }
        />
        <label style={lab}>저작권 한 줄</label>
        <input
          style={inp}
          value={draft.footer.copyrightLine}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              footer: { ...d.footer, copyrightLine: e.target.value },
            }))
          }
          placeholder="© {년도} …"
        />
      </AdminCollapsibleSection>
      ),
      "visitor-counter-edit": (
      <AdminCollapsibleSection
        titleText="방문자 카운트"
        expanded={isSec("visitor-counter-edit")}
        onToggle={() => toggleSec("visitor-counter-edit")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          표시 형식: 오늘 방문 수 + 고정 4자리 + 누적 방문 수(이 브라우저·세션당 1회만 증가). 매일 자정 일일만 초기화됩니다.
        </p>
        <label style={lab}>고정숫자변경</label>
        <input
          style={inp}
          inputMode="numeric"
          autoComplete="off"
          value={draft.visitorCounter.fixedDigits}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              visitorCounter: {
                ...d.visitorCounter,
                fixedDigits: e.target.value.replace(/\D/g, "").slice(0, 4),
              },
            }))
          }
          placeholder="9338"
        />
        <button
          type="button"
          style={{ ...btn, marginTop: "0.75rem", display: "block" }}
          onClick={() => {
            clearDurubVisitorStorage();
            setVisitorCounterResetAck(true);
            if (visitorResetAckTimer.current) clearTimeout(visitorResetAckTimer.current);
            visitorResetAckTimer.current = window.setTimeout(() => {
              visitorResetAckTimer.current = null;
              setVisitorCounterResetAck(false);
            }, 4000);
          }}
        >
          카운트 리셋
        </button>
        {visitorCounterResetAck ? (
          <p role="status" style={{ color: "#27ae60", fontSize: "0.85rem", marginTop: "0.5rem", marginBottom: 0 }}>
            이 브라우저에 저장된 방문 카운트를 초기화했습니다. 미리보기를 새로고침하면 숫자가 반영됩니다.
          </p>
        ) : null}
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "0.75rem",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={draft.visitorCounter.hideCounter}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                visitorCounter: { ...d.visitorCounter, hideCounter: e.target.checked },
              }))
            }
          />
          <span style={{ fontSize: "0.85rem", color: "#3c5243", fontWeight: 600 }}>숫자 숨기기</span>
        </label>
      </AdminCollapsibleSection>
      ),
      "payment-info-edit": (
      <AdminCollapsibleSection
        titleText="입금정보 수정"
        expanded={isSec("payment-info-edit")}
        onToggle={() => toggleSec("payment-info-edit")}
      >
        <p style={{ color: "#3c5243", fontSize: "0.85rem", marginBottom: "0.75rem", lineHeight: 1.5 }}>
          고객 화면 왼쪽 아래에 은행·계좌·이름만 줄로 표시됩니다. 값이 하나라도 있으면 나타납니다.
        </p>
        <label style={lab}>은행명</label>
        <input
          style={inp}
          value={draft.paymentInfo.bankName}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              paymentInfo: { ...d.paymentInfo, bankName: e.target.value },
            }))
          }
        />
        <label style={lab}>계좌번호</label>
        <input
          style={inp}
          value={draft.paymentInfo.accountNumber}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              paymentInfo: { ...d.paymentInfo, accountNumber: e.target.value },
            }))
          }
        />
        <label style={lab}>이름</label>
        <input
          style={inp}
          value={draft.paymentInfo.accountHolder}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              paymentInfo: { ...d.paymentInfo, accountHolder: e.target.value },
            }))
          }
        />
      </AdminCollapsibleSection>
      ),
    };
    return (
      <div style={{ padding: "0 0 1rem" }}>
        <p style={{ color: "#3c5243", fontSize: "0.9rem", marginBottom: "1rem" }}>
          글·이미지·상품·배송·오시는 길을 한 곳에서 수정합니다. 저장 시 Supabase{" "}
          <code style={{ background: "#eee", padding: "0 4px" }}>site_content</code>에 반영됩니다.
        </p>
        <p style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.75rem", lineHeight: 1.45 }}>
          왼쪽 ⋮⋮을 드래그하면 목록 순서를 바꿀 수 있습니다. 순서는 이 브라우저에만 저장됩니다.
        </p>
        {order.map((id) => {
          const node = sectionNodes[id];
          if (node == null) return null;
          return (
            <AdminDraggableSection
              key={id}
              id={id}
              onReorder={(a, b) => setSectionOrder((prev) => reorderSectionIds(prev, a, b))}
            >
              {node}
            </AdminDraggableSection>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ padding: "0 0 2rem", fontFamily: '"Pretendard", system-ui, sans-serif' }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "0.75rem 1rem",
          marginBottom: "1rem",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 700, color: "#2563eb" }}>{title}</h2>
        <button
          type="button"
          style={btn}
          disabled={saving || loading}
          onClick={() => void onSave()}
        >
          {saving ? "저장 중…" : "수정 후 저장"}
        </button>
      </div>
      {msg === "ok" && (
        <p role="status" style={{ color: "#27ae60", marginBottom: "1rem" }}>
          수정 내용이 저장되었습니다.
        </p>
      )}
      {msg === "err" && (
        <p role="alert" style={{ color: "#e74c3c", marginBottom: "1rem" }}>
          {errText}
        </p>
      )}
      {renderUnified()}
    </div>
  );
}
