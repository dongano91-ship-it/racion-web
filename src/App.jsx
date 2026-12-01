import { useState } from "react";
import {
  STORES, DISHES, ALLERGIES, DISLIKES, KITCHEN, DIETS, LIFESTYLES, PACES, MEALS, DAYS, DRINKS,
  minBudget,
  STORE_PRICE,
  DISH_MEALS,
  MEAL_TIME,
} from "./data.js";
import { RECIPES, RECIPE_STEPS } from "./recipes.js";
import { priceFor } from "./prices.js";

const R2_STEPS = [
  "Цель", "Возраст", "Рост", "Вес", "Желаемый вес", "Образ жизни", "Цикл",
  "Норма", "Напитки", "Повторы", "Дни готовки",
];

function StoreLogo({ store, size = 40 }) {
  if (store.logo) {
    return <img src={store.logo} alt="" style={{ width: size, height: size, objectFit: "contain" }} onError={(e) => { e.target.style.display = "none"; }} />;
  }
  const letter = store.name.charAt(0);
  return (
    <div style={{
      width: size, height: size, borderRadius: 12, background: "#FFE9DA",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.45, fontWeight: 800, color: "#F0894A",
    }}>{letter}</div>
  );
}

function Shell({ title, step, total, onBack, children, cta, onCta, ctaDisabled }) {
  return (
    <div style={{ minHeight: "100vh", background: "#FBF6EF", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, padding: "0 20px 120px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0" }}>
          {onBack ? <button onClick={onBack} style={backBtn}>←</button> : <div style={{ width: 38 }} />}
          <span style={{ fontSize: 18, fontWeight: 800, color: "#1C1814" }}>{title || "Рацион"}</span>
          <div style={{ width: 38 }} />
        </div>
        {total ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
              {Array.from({ length: total }).map((_, i) => (
                <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < step ? "linear-gradient(90deg,#46A074,#2C7D58)" : "#E8DFD1" }} />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#8E8275", fontWeight: 600 }}>
              <span>{title}</span>
              <span>Шаг {step} из {total}</span>
            </div>
          </div>
        ) : null}
        {children}
      </div>
      {cta ? (
        <div style={{ position: "fixed", left: "50%", bottom: 0, transform: "translateX(-50%)", width: "100%", maxWidth: 440, padding: "14px 18px 22px", background: "linear-gradient(180deg,rgba(251,246,239,0),#FBF6EF 32%)" }}>
          <button onClick={onCta} disabled={ctaDisabled} style={{
            width: "100%", border: "none", borderRadius: 17, padding: 19, fontFamily: "inherit",
            fontSize: 18, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            background: ctaDisabled ? "#EDE4D7" : "linear-gradient(135deg,#FFC56F,#FF8A5C)",
            color: ctaDisabled ? "#B4A896" : "#231C15", cursor: ctaDisabled ? "default" : "pointer",
            boxShadow: ctaDisabled ? "none" : "0 10px 22px rgba(255,138,92,.28)",
          }}>{cta} <span style={{ display: "block", width: 9, height: 9, borderTop: "2.5px solid currentColor", borderRight: "2.5px solid currentColor", transform: "rotate(45deg)" }} /></button>
        </div>
      ) : null}
    </div>
  );
}

const backBtn = { width: 38, height: 38, borderRadius: "50%", border: "1px solid rgba(60,40,20,.14)", background: "#FFFFFF", cursor: "pointer", fontSize: 18 };

export default function App() {
  // R1 state
  const [r1Step, setR1Step] = useState(0);
  const [stores, setStores] = useState([]);
  const [adults, setAdults] = useState(2);
  const [hasKids, setHasKids] = useState(false);
  const [kids, setKids] = useState([5]);
  const [meals, setMeals] = useState(["breakfast", "lunch", "dinner"]);
  const [famMeals, setFamMeals] = useState([]);
  const [budget, setBudget] = useState(null);
  const [sex, setSex] = useState(null);
  const [diet, setDiet] = useState("omni");
  const [liked, setLiked] = useState([]);
  const [seenDishes, setSeenDishes] = useState(0);
  const [allergies, setAllergies] = useState([]);
  const [dislikes, setDislikes] = useState([]);
  const [stopFoods, setStopFoods] = useState([]);
  const [kitchen, setKitchen] = useState(["stove", "oven", "micro"]);
  const [tasteIndex, setTasteIndex] = useState(0);
  const [peopleProfiles, setPeopleProfiles] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [generated, setGenerated] = useState(null);
  const [checked, setChecked] = useState(new Set());
  const [recipeDish, setRecipeDish] = useState(null);

  // R2 state
  const [mode, setMode] = useState("r1"); // r1 | ready | r2 | done
  const [r2Step, setR2Step] = useState(0);
  const [goal, setGoal] = useState("keep");
  const [age, setAge] = useState(30);
  const [height, setHeight] = useState(165);
  const [weight, setWeight] = useState(63);
  const [target, setTarget] = useState(63);
  const [life, setLife] = useState(2);
  const [cycle, setCycle] = useState("no");
  const [normMode, setNormMode] = useState("balance");
  const [coffee, setCoffee] = useState("no");
  const [repeat, setRepeat] = useState(2);
  const [days, setDays] = useState(["wed", "sat"]);

  const budgetValue = budget ?? minBudget(stores, adults, hasKids ? kids.length : 0, meals, famMeals);

  // --- R1 steps ---
  if (mode === "r1") {
    if (r1Step === 0) {
      return (
        <Shell title="Где покупаешь продукты?" step={1} total={9} onBack={null}
          cta="Далее" onCta={() => setR1Step(1)} ctaDisabled={stores.length === 0}>
          <h1 style={h1}>Где покупаешь продукты?</h1>
          <p style={sub}>Соберём меню из того, что есть на полках.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9 }}>
            {STORES.map((s) => {
              const sel = stores.includes(s.id);
              return (
                <div key={s.id} onClick={() => setStores((prev) => prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id])}
                  style={{
                    position: "relative", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                    minHeight: 96, padding: "12px 6px", borderRadius: 16, cursor: "pointer", gap: 7,
                    background: sel ? "#FFF2E6" : "#FFFFFF", border: sel ? "2px solid #FF8A5C" : "1.5px solid #E9DFD0",
                    boxShadow: sel ? "0 6px 16px rgba(255,138,92,.18)" : "0 2px 7px rgba(60,40,20,.05)",
                  }}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, border: "1px solid #F0E7DA", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <StoreLogo store={s} size={28} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.15, color: sel ? "#C2632F" : "#1C1814" }}>{s.name}</span>
                  {sel && <div style={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, borderRadius: "50%", background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#231C15", fontWeight: 900 }}>✓</div>}
                </div>
              );
            })}
          </div>
          <p style={{ marginTop: 14, textAlign: "center", fontSize: 13, fontWeight: 700, color: "#7B6F62" }}>
            {stores.length === 0 ? "Выбери хотя бы один магазин" : stores.length === 1 ? "Цены и ассортимент считаем по этому магазину" : `Выбрано ${stores.length} — соберём корзину по лучшим ценам`}
          </p>
        </Shell>
      );
    }
    if (r1Step === 1) {
      return (
        <Shell title="Кто будет кушать?" step={2} total={9} onBack={() => setR1Step(0)}
          cta="Далее" onCta={() => setR1Step(2)}>
          <h1 style={h1}>Кто будет кушать?</h1>
          <div style={{ background: "#FFFFFF", border: "1.5px solid #EFE6D8", borderRadius: 22, padding: "20px 18px", boxShadow: "0 2px 10px rgba(60,40,20,.06)" }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#6E6358", textAlign: "center" }}>Взрослые</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, marginTop: 12 }}>
              <button onClick={() => adults > 1 && setAdults(adults - 1)} style={roundBtn(adults > 1)}>−</button>
              <div style={{ fontSize: 52, fontWeight: 900, color: "#F0894A", minWidth: 56, textAlign: "center" }}>{adults}</div>
              <button onClick={() => setAdults(Math.min(8, adults + 1))} style={roundBtn(true)}>+</button>
            </div>
            <div style={{ textAlign: "center", fontSize: 13.5, color: "#8E8275", marginTop: 14 }}>Влияет на размер порций и объём закупки</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "#FFFFFF", border: "1.5px solid #EFE6D8", borderRadius: 18, padding: "14px 16px", marginTop: 12, boxShadow: "0 2px 7px rgba(60,40,20,.05)" }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#1C1814" }}>Есть дети?</div>
              <div style={{ fontSize: 12.5, color: "#9A8D7E", marginTop: 2 }}>Порции меньше, меню мягче</div>
            </div>
            <div onClick={() => setHasKids(!hasKids)} style={{ width: 52, height: 31, borderRadius: 999, padding: 3, display: "flex", cursor: "pointer", background: hasKids ? "linear-gradient(135deg,#FFC56F,#FF8A5C)" : "#E2D9CB", justifyContent: hasKids ? "flex-end" : "flex-start", boxSizing: "border-box" }}>
              <div style={{ width: 25, height: 25, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 2px 5px rgba(60,40,20,.22)" }} />
            </div>
          </div>
          {hasKids && (
            <div style={{ background: "#FFFFFF", border: "1.5px solid #EFE6D8", borderRadius: 18, padding: "6px 16px", marginTop: 12, boxShadow: "0 2px 7px rgba(60,40,20,.05)" }}>
              {kids.map((k, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "14px 0", borderBottom: "1px solid #F4EDE2" }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: "#1C1814", flex: 1 }}>Ребёнок {i + 1}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 2, background: "#F4EDE2", borderRadius: 11, padding: 4 }}>
                    <button onClick={() => setKids(kids.map((v, t) => t === i ? Math.max(1, v - 1) : v))} style={miniBtn()}>−</button>
                    <div style={{ minWidth: 56, textAlign: "center", fontSize: 13.5, fontWeight: 800, color: "#C2632F" }}>{k} {k === 1 ? "год" : k >= 2 && k <= 4 ? "года" : "лет"}</div>
                    <button onClick={() => setKids(kids.map((v, t) => t === i ? Math.min(17, v + 1) : v))} style={miniBtn()}>+</button>
                  </div>
                  <button onClick={() => setKids(kids.filter((_, t) => t !== i))} style={{ width: 26, height: 26, borderRadius: "50%", background: "#FBE3DB", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ display: "block", width: 11, height: 2, borderRadius: 2, background: "#D9563C" }} />
                  </button>
                </div>
              ))}
              <div onClick={() => setKids([...kids, 5])} style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 0", cursor: "pointer" }}>
                <span style={{ width: 24, height: 24, borderRadius: "50%", background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", display: "flex", alignItems: "center", justifyContent: "center", color: "#231C15", fontSize: 15, fontWeight: 900 }}>+</span>
                <span style={{ fontSize: 14.5, fontWeight: 800, color: "#C2632F" }}>Добавить ребёнка</span>
              </div>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#F5EFE6", borderLeft: "3px solid #FF8A5C", borderRadius: 12, padding: "14px 16px", marginTop: 12 }}>
            <span style={{ fontSize: 20 }}>🍽</span>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: "#1C1814" }}>Готовим на {adults + (hasKids ? kids.length : 0)} {adults + (hasKids ? kids.length : 0) === 1 ? "человека" : "человек"}</div>
              <div style={{ fontSize: 13, color: "#6E6358", marginTop: 2 }}>Каждое блюдо — {adults + (hasKids ? kids.length : 0)} порции за одну готовку.</div>
            </div>
          </div>
        </Shell>
      );
    }
    if (r1Step === 2) {
      const toggle = (arr, setArr, id) => setArr((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
      return (
        <Shell title="Приёмы пищи" step={3} total={9} onBack={() => setR1Step(1)}
          cta="Далее" onCta={() => setR1Step(3)}>
          <h1 style={h1}>Сколько приёмов пищи в день?</h1>
          <p style={sub}>Отметь, что готовишь только себе, а что — на всю семью.</p>
          <div style={card}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, color: "#A99B85", textTransform: "uppercase", marginBottom: 9 }}>Ты</div>
            {MEALS.map((m, i) => (
              <div key={m.my} onClick={() => toggle(meals, setMeals, m.my)} style={row(i === MEALS.length - 1)}>
                <span style={{ fontSize: 18 }}>{m.emoji}</span>
                <span style={{ flex: 1, fontSize: 15.5, fontWeight: meals.includes(m.my) ? 800 : 600, color: meals.includes(m.my) ? "#1C1814" : "#6E6358" }}>{m.name}</span>
                <CheckBox checked={meals.includes(m.my)} />
              </div>
            ))}
          </div>
          <div style={{ ...card, marginTop: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, color: "#A99B85", textTransform: "uppercase", marginBottom: 9 }}>Семья</div>
            {MEALS.map((m, i) => (
              <div key={m.fam} onClick={() => toggle(famMeals, setFamMeals, m.fam)} style={row(i === MEALS.length - 1)}>
                <span style={{ fontSize: 18 }}>{m.emoji}</span>
                <span style={{ flex: 1, fontSize: 15.5, fontWeight: famMeals.includes(m.fam) ? 800 : 600, color: famMeals.includes(m.fam) ? "#1C1814" : "#6E6358" }}>{m.famName}</span>
                <CheckBox checked={famMeals.includes(m.fam)} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#F5EFE6", borderLeft: "3px solid #FF8A5C", borderRadius: 12, padding: "14px 16px", marginTop: 14 }}>
            <span style={{ fontSize: 20 }}>⏰</span>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "#4A4036", lineHeight: 1.4 }}>Общие приёмы готовим сразу на всех, остальное — одной порцией для тебя.</div>
          </div>
        </Shell>
      );
    }
    if (r1Step === 3) {
      return (
        <Shell title="Бюджет" step={4} total={9} onBack={() => setR1Step(2)}
          cta="Далее" onCta={() => setR1Step(4)}>
          <h1 style={h1}>Бюджет на неделю</h1>
          <p style={sub}>Не будем предлагать то, что в него не влезет.</p>
          <div style={{ ...card, textAlign: "center" }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#6E6358" }}>Бюджет на неделю, ₽</div>
            <input type="number" value={budgetValue} onChange={(e) => setBudget(Number(e.target.value))} style={{ fontSize: 36, fontWeight: 900, color: "#F0894A", textAlign: "center", border: "none", outline: "none", width: "100%", background: "transparent", marginTop: 8 }} />
            <div style={{ fontSize: 13.5, color: "#8E8275", marginTop: 4 }}>≈ {Math.round(budgetValue / (adults + (hasKids ? kids.length : 0) || 1))} ₽ на человека в неделю</div>
          </div>
          <div style={{ background: "#FFF4E8", border: "1.5px solid #F0E1CF", borderRadius: 18, padding: 18, textAlign: "center", marginTop: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "#6E6358" }}>Сбалансированно</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1C1814", marginTop: 4 }}>Мясо, рыба и овощи каждый день</div>
            <div style={{ fontSize: 13, color: "#8E8275", marginTop: 8 }}>Минимум на {adults + (hasKids ? kids.length : 0)} человек: {minBudget(stores, adults, hasKids ? kids.length : 0, meals, famMeals)} ₽</div>
          </div>
          <div style={{ textAlign: "center", fontSize: 13, fontWeight: 600, color: "#7B6F62", marginTop: 14 }}>Хороший бюджет — ориентир 2 800 ₽ на взрослого и 1 900 ₽ на ребёнка.</div>
        </Shell>
      );
    }
    if (r1Step === 4) {
      return (
        <Shell title="Пол" step={5} total={9} onBack={() => setR1Step(3)}
          cta="Далее" onCta={() => sex && setR1Step(5)} ctaDisabled={!sex}>
          <h1 style={h1}>Какой у тебя пол?</h1>
          <p style={sub}>Нужен для расчёта дневной нормы калорий.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[{ id: "f", emoji: "👩", name: "Женский" }, { id: "m", emoji: "👨", name: "Мужской" }].map((s) => (
              <div key={s.id} onClick={() => setSex(s.id)} style={choiceCard(sex === s.id, true)}>
                <span style={{ fontSize: 44 }}>{s.emoji}</span>
                <span style={{ fontSize: 16, fontWeight: sex === s.id ? 800 : 600, color: sex === s.id ? "#C2632F" : "#1C1814" }}>{s.name}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r1Step === 5) {
      return (
        <Shell title="Тип питания" step={6} total={9} onBack={() => setR1Step(4)}
          cta="Далее" onCta={() => setR1Step(6)}>
          <h1 style={h1}>Какой у тебя тип питания?</h1>
          <p style={sub}>Это поможет подобрать подходящие блюда.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {DIETS.map((d) => (
              <div key={d.id} onClick={() => setDiet(d.id)} style={choiceCard(diet === d.id)}>
                <span style={{ fontSize: 26 }}>{d.emoji}</span>
                <span style={{ fontSize: 14, fontWeight: diet === d.id ? 800 : 600, color: diet === d.id ? "#C2632F" : "#1C1814" }}>{d.name}</span>
                <span style={{ fontSize: 11.5, color: "#8E8275" }}>{d.sub}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r1Step === 6) {
      const products = [...new Set(Object.values(RECIPES).flat().map((i) => i.name))].sort();
      const categories = {
        "Овощи": ["Картофель", "Морковь", "Лук репчатый", "Перец болгарский", "Брокколи", "Шпинат", "Капуста", "Свёкла", "Баклажан", "Кабачок", "Томаты", "Чеснок"],
        "Фрукты и ягоды": ["Банан", "Лимон", "Ягоды", "Ягоды замороженные"],
        "Мясо и птица": ["Говядина", "Индейка", "Куриное филе", "Фарш говяжий", "Фарш куриный"],
        "Рыба и морепродукты": ["Треска", "Белая рыба", "Лосось"],
        "Крупы и макароны": ["Рис", "Гречка", "Пшено", "Овсяные хлопья", "Паста", "Мука", "Манка"],
        "Молочные": ["Сливки 10%", "Молоко", "Йогурт", "Сметана", "Творог", "Сыр твёрдый"],
        "Яйца": ["Яйцо"],
        "Бобовые и соя": ["Тофу", "Соевый соус"],
        "Грибы": ["Шампиньоны"],
        "Орехи и семена": ["Грецкие орехи", "Семена льна", "Мёд", "Изюм", "Гранола"],
        "Масла и соусы": ["Масло растительное", "Масло сливочное", "Масло кунжутное", "Томатная паста"],
        "Прочее": ["Соль"],
      };
      const toggle = (name) => setSelectedProducts((p) => p.includes(name) ? p.filter((x) => x !== name) : [...p, name]);
      const toggleAll = (cat) => {
        const items = categories[cat].filter((x) => products.includes(x));
        const allSelected = items.every((x) => selectedProducts.includes(x));
        if (allSelected) setSelectedProducts((p) => p.filter((x) => !items.includes(x)));
        else setSelectedProducts((p) => [...new Set([...p, ...items])]);
      };
      return (
        <Shell title="Продукты" step={7} total={9} onBack={() => setR1Step(5)}
          cta="Далее" onCta={() => setR1Step(7)}>
          <h1 style={h1}>Какие продукты вам доступны и нравятся?</h1>
          <p style={sub}>Отметьте продукты по категориям — подберём блюда из них.</p>
          {Object.keys(categories).map((cat) => {
            const items = categories[cat].filter((x) => products.includes(x));
            if (items.length === 0) return null;
            const allSel = items.every((x) => selectedProducts.includes(x));
            return (
              <div key={cat} style={{ ...card, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: "#1C1814" }}>{cat}</span>
                  <button onClick={() => toggleAll(cat)} style={{ padding: "4px 10px", borderRadius: 8, border: "1.5px solid #E9DFD0", background: allSel ? "#FFF2E6" : "#FFFFFF", fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#C2632F" }}>{allSel ? "Снять все" : "Выбрать все"}</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {items.map((prod) => {
                    const sel = selectedProducts.includes(prod);
                    return (
                      <span key={prod} onClick={() => toggle(prod)} style={{ padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: sel ? 800 : 600, background: sel ? "linear-gradient(135deg,#FFC56F,#FF8A5C)" : "#F4EDE2", color: sel ? "#231C15" : "#1C1814" }}>{prod}</span>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <p style={{ marginTop: 12, textAlign: "center", fontSize: 13, color: "#7B6F62" }}>
            {selectedProducts.length === 0 ? "Можно не выбирать — покажем все блюда" : `Выбрано: ${selectedProducts.length}`}
          </p>
        </Shell>
      );
    }
    if (r1Step === 7) {
      const toggle = (arr, setArr, id) => setArr((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
      return (
        <Shell title="Аллергии" step={8} total={9} onBack={() => setR1Step(6)}
          cta="Далее" onCta={() => setR1Step(8)}>
          <h1 style={h1}>Аллергии и ограничения</h1>
          <p style={sub}>Отметь всё, что не должно попасть в меню.</p>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, color: "#A99B85", textTransform: "uppercase", marginBottom: 9 }}>Аллергии</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {ALLERGIES.map((a) => (
              <div key={a.id} onClick={() => toggle(allergies, setAllergies, a.id)} style={choiceCard(allergies.includes(a.id))}>
                <span style={{ fontSize: 20 }}>{a.emoji}</span>
                <span style={{ fontSize: 13.5, fontWeight: allergies.includes(a.id) ? 800 : 600, color: allergies.includes(a.id) ? "#C2632F" : "#1C1814" }}>{a.name}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, color: "#A99B85", textTransform: "uppercase", marginTop: 16, marginBottom: 9 }}>Не люблю</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {DISLIKES.map((d) => (
              <div key={d.id} onClick={() => toggle(dislikes, setDislikes, d.id)} style={choiceCard(dislikes.includes(d.id))}>
                <span style={{ fontSize: 20 }}>{d.emoji}</span>
                <span style={{ fontSize: 13.5, fontWeight: dislikes.includes(d.id) ? 800 : 600, color: dislikes.includes(d.id) ? "#C2632F" : "#1C1814" }}>{d.name}</span>
              </div>
            ))}
          </div>
          <div style={{ ...card, marginTop: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 8 }}>Чего-то не хватает?</div>
            <div style={{ display: "flex", gap: 10 }}>
              <input placeholder="Напиши продукт" style={{ flex: 1, padding: "12px 14px", borderRadius: 14, border: "1.5px solid #E9DFD0", fontSize: 15, outline: "none" }}
                onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { setStopFoods([...stopFoods, e.target.value.trim()]); e.target.value = ""; } }} />
            </div>
            {stopFoods.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                {stopFoods.map((f, i) => (
                  <span key={i} onClick={() => setStopFoods(stopFoods.filter((_, t) => t !== i))} style={{ padding: "8px 12px", borderRadius: 999, background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", color: "#231C15", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>{f} ✕</span>
                ))}
              </div>
            )}
          </div>
        </Shell>
      );
    }
    if (r1Step === 8) {
      const toggle = (arr, setArr, id) => setArr((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
      return (
        <Shell title="Кухня" step={9} total={9} onBack={() => setR1Step(7)}
          cta="Далее" onCta={() => {
            const count = adults + (hasKids ? kids.length : 0);
            const init = Array.from({ length: count }, (_, i) => ({
              name: `Человек ${i + 1}`,
              age: i < adults ? 30 : (kids[i - adults] || 8),
              height: i < adults ? 170 : 120,
              weight: i < adults ? 70 : 30,
              sex: sex || "f",
              goal: "keep",
              activity: 2,
              isChild: i >= adults,
            }));
            setPeopleProfiles(init);
            setMode("profiles");
          }}>
          <h1 style={h1}>Что есть на кухне?</h1>
          <p style={sub}>Отметь всё, чем реально готовишь.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {KITCHEN.map((k) => (
              <div key={k.id} onClick={() => toggle(kitchen, setKitchen, k.id)} style={choiceCard(kitchen.includes(k.id))}>
                <span style={{ fontSize: 22 }}>{k.emoji}</span>
                <span style={{ fontSize: 13.5, fontWeight: kitchen.includes(k.id) ? 800 : 600, color: kitchen.includes(k.id) ? "#C2632F" : "#1C1814" }}>{k.name}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
  }

  // --- Profiles screen ---
  if (mode === "profiles") {
    const updateProfile = (i, field, value) => {
      setPeopleProfiles((prev) => prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
    };
    return (
      <Shell title="Профили" step={10} total={10} onBack={() => setMode("r1")}>
        <h1 style={h1}>Профили людей</h1>
        <p style={sub}>Укажите данные каждого — рассчитаем норму калорий.</p>
        {peopleProfiles.map((p, i) => (
          <div key={i} style={{ ...card, marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#1C1814", marginBottom: 8 }}>{p.isChild ? "Ребёнок" : "Взрослый"} {i + 1}</div>
            <input placeholder="Имя" value={p.name} onChange={(e) => updateProfile(i, "name", e.target.value)} style={inputStyle} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
              <input type="number" placeholder="Возраст" value={p.age} onChange={(e) => updateProfile(i, "age", Number(e.target.value))} style={inputStyle} />
              <select value={p.sex} onChange={(e) => updateProfile(i, "sex", e.target.value)} style={inputStyle}>
                <option value="f">Женский</option>
                <option value="m">Мужской</option>
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
              <input type="number" placeholder="Рост, см" value={p.height} onChange={(e) => updateProfile(i, "height", Number(e.target.value))} style={inputStyle} />
              <input type="number" placeholder="Вес, кг" value={p.weight} onChange={(e) => updateProfile(i, "weight", Number(e.target.value))} style={inputStyle} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
              <select value={p.goal} onChange={(e) => updateProfile(i, "goal", e.target.value)} style={inputStyle}>
                <option value="lose">Похудеть</option>
                <option value="keep">Поддерживать</option>
                <option value="gain">Набрать мышцы</option>
              </select>
              <select value={p.activity} onChange={(e) => updateProfile(i, "activity", Number(e.target.value))} style={inputStyle}>
                <option value={0}>Сидячий</option>
                <option value={1}>Спокойный</option>
                <option value={2}>Умеренный</option>
                <option value={3}>Активный</option>
                <option value={4}>Очень активный</option>
              </select>
            </div>
            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: "#C2632F" }}>
              Норма: {calorieTarget(p)} ккал/день
            </div>
          </div>
        ))}
        <button onClick={() => setMode("ready")} style={{ width: "100%", border: "none", borderRadius: 17, padding: 19, fontFamily: "inherit", fontSize: 18, fontWeight: 800, background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", color: "#231C15", cursor: "pointer", boxShadow: "0 10px 22px rgba(255,138,92,.28)" }}>Готово</button>
      </Shell>
    );
  }

  // --- Ready screen ---
  if (mode === "ready") {
    const kcal = sex === "m" ? 1850 : 1600;
    return (
      <div style={{ minHeight: "100vh", background: "#FBF6EF", display: "flex", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: 440, padding: "0 20px 40px", boxSizing: "border-box", textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, background: "linear-gradient(100deg,#FFBC4F,#FB7A43)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "14px 0" }}>Рацион</div>
          <div style={{ width: 74, height: 74, borderRadius: 24, background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "40px auto 20px", boxShadow: "0 14px 30px rgba(255,138,92,.3)" }}>📊</div>
          <h1 style={{ margin: "0 0 8px", fontSize: 25, fontWeight: 900, color: "#1C1814" }}>Рацион готов</h1>
          <p style={{ margin: "0 0 24px", fontSize: 15.5, fontWeight: 600, lineHeight: 1.45, color: "#6E6358", maxWidth: 320, marginLeft: "auto", marginRight: "auto" }}>
            Мы можем адаптировать его под твою норму КБЖУ и подобрать план активности. Займёт 5 минуток.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11, width: "100%" }}>
            <button onClick={() => {
              const peopleCount = peopleProfiles.length || (adults + (hasKids ? kids.length : 0));
              const dailyTarget = peopleProfiles.reduce((s, p) => s + calorieTarget(p), 0) || minBudget(stores, adults, hasKids ? kids.length : 0, meals, famMeals);
              const goalMult = (g) => (g === "lose" ? 0.85 : g === "gain" ? 1.15 : 1.0);
              const portionUnits = peopleProfiles.length ? peopleProfiles.reduce((s, p) => s + goalMult(p.goal), 0) : peopleCount;
              const slots = meals.length ? meals : ["breakfast", "lunch", "dinner"];
              const usage = {};
              const menu = [];
              let prevDayDishes = new Set();
              for (let d = 0; d < 7; d++) {
                const daySlots = {};
                const dayUsed = new Set();
                let remaining = dailyTarget;
                for (const slot of slots) {
                  const slotsLeft = slots.length - Object.keys(daySlots).length;
                  const targetPerSlot = remaining / slotsLeft;
                  const likedSet = new Set(liked);
                  const productOk = (dish) => {
                    if (selectedProducts.length === 0) return true;
                    const recipe = RECIPES[dish.name] || [];
                    return recipe.every((ing) => selectedProducts.includes(ing.name));
                  };
                  const baseCandidates = DISHES.filter((dish) => (usage[dish.name] || 0) < repeat && !dayUsed.has(dish.name) && !prevDayDishes.has(dish.name) && (DISH_MEALS[dish.name] || []).includes(slot) && (dish.requires || []).every((r) => kitchen.includes(r)) && productOk(dish));
                  const likedCandidates = baseCandidates.filter((dish) => likedSet.has(dish.name));
                  const candidates = likedSet.size && likedCandidates.length ? likedCandidates : baseCandidates;
                  const pool = candidates.length ? candidates : DISHES.filter((dish) => (usage[dish.name] || 0) < repeat && !dayUsed.has(dish.name) && (DISH_MEALS[dish.name] || []).includes(slot) && (dish.requires || []).every((r) => kitchen.includes(r)));
                  // Fallback: if no candidates pass all filters, pick randomly from DISHES that fit meal and aren't used today/prev day
                  const fallback = DISHES.filter((dish) => (DISH_MEALS[dish.name] || []).includes(slot) && !dayUsed.has(dish.name) && !prevDayDishes.has(dish.name) && (dish.requires || []).every((r) => kitchen.includes(r)) && productOk(dish));
                  const pool2 = pool.length ? pool : fallback;
                  // Shuffle pool2 randomly: pick random element instead of sort
                  const randIdx = Math.floor(Math.random() * pool2.length);
                  const chosen = pool2[randIdx] || (() => { for (const d of DISHES) { if ((DISH_MEALS[d.name] || []).includes(slot) && !dayUsed.has(d.name) && !prevDayDishes.has(d.name) && productOk(d)) return d; } return DISHES[0]; })();
                  daySlots[slot] = chosen;
                  // Only increment usage if the chosen dish is in our tracking set
                  if (chosen.name && (usage[chosen.name] !== undefined)) { usage[chosen.name] = (usage[chosen.name] || 0) + 1; }
                  dayUsed.add(chosen.name);
                  remaining -= chosen.kcal * portionUnits;
                }
                prevDayDishes = dayUsed;
                menu.push({ day: d + 1, slots: daySlots });
              }
              // shopping list with per-store split
              const agg = {};
              for (const day of menu) {
                for (const slot of Object.keys(day.slots)) {
                  const dish = day.slots[slot];
                  const recipe = RECIPES[dish.name] || [];
                  for (const ing of recipe) {
                    const key = ing.name + "|" + ing.unit;
                    if (!agg[key]) agg[key] = { name: ing.name, unit: ing.unit, qty: 0 };
                    agg[key].qty += ing.qty * portionUnits;
                  }
                }
              }
              const storeList = stores.length ? stores : ["mag"];
              // deterministic hash
              const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
              const shopping = Object.values(agg).map((it) => {
                const base = priceFor(it.name);
                // compute best store
                let bestStore = storeList[0];
                let bestPrice = Infinity;
                for (const st of storeList) {
                  const mult = STORE_PRICE[st] || 1;
                  const variation = 1 + ((hash(it.name + st) % 20) - 10) / 100;
                  const price = base * mult * variation;
                  if (price < bestPrice) { bestPrice = price; bestStore = st; }
                }
                return {
                  ...it,
                  store: bestStore,
                  price: Math.round(bestPrice * 100) / 100,
                  cost: Math.round(it.qty * bestPrice * 100) / 100,
                };
              });
              const totalCost = shopping.reduce((s, it) => s + it.cost, 0);
              setGenerated({ menu, shopping, dailyTarget, peopleCount, portionUnits, totalCost: Math.round(totalCost) });
              setMode("done");
            }} style={bigBtn("#FFF4E8", "#1C1814")}>Получить рацион</button>
            <button onClick={() => { setMode("r2"); setR2Step(0); }} style={bigBtn("linear-gradient(135deg,#FFC56F,#FF8A5C)", "#FFFFFF")}>Получить рацион по КБЖУ и план активности</button>
          </div>
          <div style={{ marginTop: 24, fontSize: 13, color: "#7B6F62" }}>В бесплатной версии рацион доступен без оплаты.</div>
        </div>
      </div>
    );
  }

  // --- R2 anketa ---
  if (mode === "r2") {
    const back = () => { if (r2Step > 0) setR2Step(r2Step - 1); else setMode("ready"); };
    const total = R2_STEPS.length;
    if (r2Step === 0) {
      return (
        <Shell title="Цель" step={1} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(1)}>
          <h1 style={h1}>Какая у тебя цель?</h1>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[{ id: "lose", emoji: "⚖️", name: "Похудеть" }, { id: "keep", emoji: "🤍", name: "Поддерживать вес" }, { id: "gain", emoji: "💪", name: "Набрать мышцы" }].map((g) => (
              <div key={g.id} onClick={() => setGoal(g.id)} style={choiceCard(goal === g.id, true)}>
                <span style={{ fontSize: 26 }}>{g.emoji}</span>
                <span style={{ fontSize: 16, fontWeight: goal === g.id ? 800 : 600, color: goal === g.id ? "#C2632F" : "#1C1814" }}>{g.name}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 1) {
      return (
        <Shell title="Возраст" step={2} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(2)}>
          <h1 style={h1}>Сколько тебе лет?</h1>
          <p style={sub}>Потяни, чтобы выбрать</p>
          <div style={{ textAlign: "center", fontSize: 56, fontWeight: 900, color: "#F0894A", marginBottom: 16 }}>{age}</div>
          <input type="range" min={14} max={90} value={age} onChange={(e) => setAge(Number(e.target.value))} style={{ width: "100%" }} />
        </Shell>
      );
    }
    if (r2Step === 2) {
      return (
        <Shell title="Рост" step={3} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(3)}>
          <h1 style={h1}>Какой у тебя рост?</h1>
          <div style={{ textAlign: "center", fontSize: 56, fontWeight: 900, color: "#F0894A", marginBottom: 8 }}>{height} <span style={{ fontSize: 24 }}>см</span></div>
          <input type="range" min={145} max={195} value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: "100%" }} />
        </Shell>
      );
    }
    if (r2Step === 3) {
      return (
        <Shell title="Вес" step={4} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(4)}>
          <h1 style={h1}>Какой у тебя вес?</h1>
          <div style={{ textAlign: "center", fontSize: 56, fontWeight: 900, color: "#F0894A", marginBottom: 8 }}>{weight} <span style={{ fontSize: 24 }}>кг</span></div>
          <input type="range" min={40} max={120} value={weight} onChange={(e) => setWeight(Number(e.target.value))} style={{ width: "100%" }} />
        </Shell>
      );
    }
    if (r2Step === 4) {
      return (
        <Shell title="Желаемый вес" step={5} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(5)}>
          <h1 style={h1}>В каком весе держимся?</h1>
          <div style={{ textAlign: "center", fontSize: 56, fontWeight: 900, color: "#F0894A", marginBottom: 8 }}>{target} <span style={{ fontSize: 24 }}>кг</span></div>
          <input type="range" min={40} max={120} value={target} onChange={(e) => setTarget(Number(e.target.value))} style={{ width: "100%" }} />
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            {PACES.map((p) => (
              <div key={p.id} onClick={() => {}} style={{ flex: 1, ...card, textAlign: "center", cursor: "pointer" }}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "#1C1814" }}>{p.name}</div>
                <div style={{ fontSize: 15, fontWeight: 900, color: "#C2632F", marginTop: 4 }}>−{p.kg} кг</div>
                <div style={{ fontSize: 11, color: "#8E8275" }}>в неделю</div>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 5) {
      return (
        <Shell title="Образ жизни" step={6} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(6)}>
          <h1 style={h1}>Твой образ жизни?</h1>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {LIFESTYLES.map((ls) => (
              <div key={ls.id} onClick={() => setLife(ls.id)} style={choiceCard(life === ls.id, true)}>
                <span style={{ fontSize: 22 }}>{ls.emoji}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: life === ls.id ? 800 : 600, color: life === ls.id ? "#C2632F" : "#1C1814" }}>{ls.name}</div>
                  <div style={{ fontSize: 12.5, color: "#8E8275" }}>{ls.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 6) {
      return (
        <Shell title="Цикл" step={7} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(7)}>
          <h1 style={h1}>Подстраивать меню под фазу цикла?</h1>
          <p style={sub}>Голод и тяга к сладкому меняются по дням — можем это учитывать.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[{ id: "yes", emoji: "💛", name: "Да, подстраивать" }, { id: "no", emoji: "🚫", name: "Не сейчас" }, { id: "preg", emoji: "🤰", name: "Беременность или ГВ" }].map((c) => (
              <div key={c.id} onClick={() => setCycle(c.id)} style={choiceCard(cycle === c.id, true)}>
                <span style={{ fontSize: 22 }}>{c.emoji}</span>
                <span style={{ fontSize: 15, fontWeight: cycle === c.id ? 800 : 600, color: cycle === c.id ? "#C2632F" : "#1C1814" }}>{c.name}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 7) {
      const r2Target = calorieTarget({ sex, weight, height, age, goal, activity: life });
      const protein = Math.round(weight * 1.8);
      const fat = Math.round(weight * 0.9);
      const carbs = Math.max(0, Math.round((r2Target - protein * 4 - fat * 9) / 4));
      return (
        <Shell title="Норма" step={8} total={total} onBack={back} cta="Всё верно, продолжить" onCta={() => setR2Step(8)}>
          <h1 style={h1}>Твоя дневная норма</h1>
          <div style={{ textAlign: "center", fontSize: 56, fontWeight: 900, color: "#F0894A", marginBottom: 4 }}>{r2Target} <span style={{ fontSize: 20 }}>ккал в день</span></div>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 16 }}>
            <button style={miniBtn()}>−</button>
            <span style={{ fontSize: 13, color: "#8E8275", alignSelf: "center" }}>подкрутить ±50</span>
            <button style={miniBtn()}>+</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
            {[{ label: "Белки", val: protein, unit: "г" }, { label: "Жиры", val: fat, unit: "г" }, { label: "Углеводы", val: carbs, unit: "г" }].map((m) => (
              <div key={m.label} style={{ ...card, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#1C1814" }}>{m.val}<span style={{ fontSize: 14 }}> {m.unit}</span></div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#8E8275", marginTop: 4 }}>{m.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {["Сбалансированно", "Больше белка", "Меньше углеводов"].map((m) => (
              <button key={m} onClick={() => setNormMode(m)} style={{ padding: "10px 14px", borderRadius: 14, border: "1.5px solid #E9DFD0", background: normMode === m ? "#FFF2E6" : "#FFFFFF", fontWeight: 700, fontSize: 13, cursor: "pointer", color: normMode === m ? "#C2632F" : "#1C1814" }}>{m}</button>
            ))}
          </div>
          <button style={{ width: "100%", padding: "12px", borderRadius: 14, border: "1.5px dashed #E9DFD0", background: "transparent", color: "#8E8275", fontWeight: 600, cursor: "pointer" }}>настроить точнее ▾</button>
        </Shell>
      );
    }
    if (r2Step === 8) {
      return (
        <Shell title="Напитки" step={9} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(9)}>
          <h1 style={h1}>У тебя есть привычка пить кофе, матчу или какао?</h1>
          <p style={sub}>Учтём калорийность напитков в дневной норме.</p>
          <div style={{ display: "flex", gap: 10 }}>
            {["Нет", "Да"].map((c) => (
              <div key={c} onClick={() => setCoffee(c === "Да" ? "yes" : "no")} style={{ flex: 1, ...choiceCard((coffee === "yes") === (c === "Да")) }} className="">
                <span style={{ fontSize: 16, fontWeight: 700 }}>{c}</span>
              </div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 9) {
      return (
        <Shell title="Повторы" step={10} total={total} onBack={back} cta="Далее" onCta={() => setR2Step(10)}>
          <h1 style={h1}>Как часто блюдо может повторяться?</h1>
          <p style={sub}>Готовим сразу на несколько порций — так экономнее.</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
            {[1, 2, 3].map((n) => (
              <div key={n} onClick={() => setRepeat(n)} style={{ width: 64, height: 64, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900, cursor: "pointer", background: repeat === n ? "linear-gradient(135deg,#FFC56F,#FF8A5C)" : "#FFFFFF", color: repeat === n ? "#231C15" : "#1C1814", border: repeat === n ? "none" : "1.5px solid #E9DFD0", boxShadow: repeat === n ? "0 6px 16px rgba(255,138,92,.18)" : "none" }}>{n}</div>
            ))}
          </div>
        </Shell>
      );
    }
    if (r2Step === 10) {
      const toggleDay = (id) => setDays((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
      return (
        <Shell title="Дни готовки" step={11} total={total} onBack={back} cta="Готово" onCta={() => { const updated = peopleProfiles.length ? peopleProfiles.map((p, i) => i === 0 ? { ...p, age, height, weight, sex, goal, activity: life } : p) : [{ name: "Человек 1", age, height, weight, sex, goal, activity: life, isChild: false }]; setPeopleProfiles(updated); setMode("ready"); }}>
          <h1 style={h1}>В какие дни готовишь?</h1>
          <p style={sub}>Отметь свободные дни — в них поставим готовку впрок.</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
            {DAYS.map((d) => (
              <div key={d.id} onClick={() => toggleDay(d.id)} style={{ padding: "10px 14px", borderRadius: 12, cursor: "pointer", fontWeight: 800, fontSize: 14, background: days.includes(d.id) ? "linear-gradient(135deg,#FFC56F,#FF8A5C)" : "#FFFFFF", color: days.includes(d.id) ? "#231C15" : "#1C1814", border: days.includes(d.id) ? "none" : "1.5px solid #E9DFD0" }}>{d.short}</div>
            ))}
          </div>
          <div style={{ ...card }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 8 }}>Расписание свежести</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {DAYS.map((d) => (
                <div key={d.id} style={{ textAlign: "center", flex: 1, minWidth: 40 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#8E8275" }}>{d.short}</div>
                  <div style={{ fontSize: 16, marginTop: 2 }}>{days.includes(d.id) ? "🔥" : "🌿"}</div>
                </div>
              ))}
            </div>
          </div>
        </Shell>
      );
    }
  }

  // --- Done ---
  const g = generated;
  return (
    <div style={{ minHeight: "100vh", background: "#FBF6EF", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, padding: "0 20px 40px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 22, fontWeight: 900, background: "linear-gradient(100deg,#FFBC4F,#FB7A43)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "14px 0", textAlign: "center" }}>Рацион</div>
        <div style={{ width: 84, height: 84, borderRadius: 28, background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, margin: "20px auto 12px", boxShadow: "0 14px 30px rgba(255,138,92,.3)" }}>🍽</div>
        <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 900, color: "#1C1814", textAlign: "center" }}>Рацион готов!</h1>
        <p style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, lineHeight: 1.45, color: "#4A4036", textAlign: "center" }}>
          Норма: {g ? g.dailyTarget : 0} ккал/день на {g ? g.peopleCount : 0} чел. Магазины: {stores.map((s) => STORES.find((x) => x.id === s)?.name).join(", ")}.
        </p>

        {peopleProfiles.length > 0 && (
          <div style={{ ...card, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 8 }}>Калории по людям</div>
            {peopleProfiles.map((p, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: i === peopleProfiles.length - 1 ? "none" : "1px solid #F4EDE2" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1C1814" }}>{p.name}</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#C2632F" }}>{calorieTarget(p)} ккал</span>
              </div>
            ))}
          </div>
        )}

        {g && (
          <>
            <div style={{ ...card, marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 8 }}>Меню на 7 дней</div>
              {g.menu.map((day) => (
                <div key={day.day} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#1C1814", marginBottom: 4 }}>День {day.day}</div>
                  {Object.keys(day.slots).map((slot) => {
                    const dish = day.slots[slot];
                    return (
                      <div key={slot} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #F4EDE2" }}>
                        <img src={dish.img} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", background: "#F4EBDB" }} onError={(e)=>{e.target.style.display='none'}} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: "#1C1814" }}>{slot === "breakfast" ? "Завтрак" : slot === "lunch" ? "Обед" : slot === "dinner" ? "Ужин" : "Перекус"} · {MEAL_TIME[slot] || ""}</div>
                          <div style={{ fontSize: 13, color: "#4A4036" }}>{dish.name} ({dish.kcal} ккал)</div>
                        </div>
                        <button onClick={() => setRecipeDish(dish)} style={{ padding: "6px 10px", borderRadius: 10, border: "1.5px solid #E9DFD0", background: "#FFFFFF", fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#C2632F" }}>Рецепт</button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div style={{ ...card, marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 8 }}>Список покупок (Набережные Челны)</div>
              {stores.length > 1 && (
                <div style={{ fontSize: 12, color: "#6E6358", marginBottom: 8 }}>
                  Разделено по магазинам: дешевле покупать в указанном.
                </div>
              )}
              {Object.keys(
                g.shopping.reduce((acc, it) => {
                  (acc[it.store] = acc[it.store] || []).push(it);
                  return acc;
                }, {})
              ).map((st) => (
                <div key={st} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#1C1814", marginBottom: 4 }}>
                    {STORES.find((x) => x.id === st)?.name || st}
                  </div>
                  {g.shopping.filter((it) => it.store === st).map((it, i) => {
                    const key = it.name + "|" + it.unit;
                    const isChecked = checked.has(key);
                    return (
                      <div key={i} onClick={() => {
                        setChecked((prev) => {
                          const next = new Set(prev);
                          if (next.has(key)) next.delete(key); else next.add(key);
                          return next;
                        });
                      }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #F4EDE2", cursor: "pointer", opacity: isChecked ? 0.5 : 1 }}>
                        <span style={{ fontSize: 13, color: "#1C1814", textDecoration: isChecked ? "line-through" : "none" }}>
                          {isChecked ? "✓ " : "○ "}{it.name} — {Math.round(it.qty)} {it.unit}
                        </span>
                        <span style={{ fontWeight: 700, color: "#C2632F", fontSize: 13 }}>{it.cost} ₽</span>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8, marginTop: 4, borderTop: "1.5px solid #EFE6D8", fontWeight: 800, color: "#1C1814" }}>
                <span>Итого</span>
                <span>{g.totalCost} ₽</span>
              </div>
            </div>
          </>
        )}

        {recipeDish && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={() => setRecipeDish(null)}>
            <div style={{ background: "#FFFFFF", borderRadius: 20, padding: 20, maxWidth: 360, width: "90%", maxHeight: "80vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1C1814", marginBottom: 8 }}>{recipeDish.name}</div>
              <img src={recipeDish.img} alt="" style={{ width: "100%", borderRadius: 12, marginBottom: 12 }} onError={(e)=>{e.target.style.display='none'}} />
              <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginBottom: 6 }}>Ингредиенты (на 1 порцию)</div>
              {(RECIPES[recipeDish.name] || []).map((ing, i) => (
                <div key={i} style={{ fontSize: 13, color: "#4A4036", padding: "4px 0", borderBottom: "1px solid #F4EDE2" }}>
                  {ing.name} — {ing.qty} {ing.unit}
                </div>
              ))}
              <div style={{ fontSize: 13, fontWeight: 700, color: "#A99B85", marginTop: 10, marginBottom: 6 }}>Как готовить</div>
              <ol style={{ fontSize: 13, color: "#4A4036", lineHeight: 1.6, paddingLeft: 18, margin: 0 }}>
                {(RECIPE_STEPS[recipeDish.name] || []).map((st, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>{st}</li>
                ))}
              </ol>
              <div style={{ fontSize: 12, color: "#8E8275", marginTop: 8 }}>
                Время приёма: {MEAL_TIME[Object.keys(recipeDish && g && g.menu[0].slots).find((k) => g.menu[0].slots[k] === recipeDish) || "lunch"] || ""}
              </div>
              <button onClick={() => setRecipeDish(null)} style={{ marginTop: 12, width: "100%", padding: 12, borderRadius: 12, border: "none", background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", fontWeight: 800, cursor: "pointer", color: "#231C15" }}>Закрыть</button>
            </div>
          </div>
        )}

        <button onClick={() => { setMode("r1"); setR1Step(0); setGenerated(null); }} style={{ width: "100%", border: "none", borderRadius: 17, padding: 19, fontFamily: "inherit", fontSize: 18, fontWeight: 800, background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", color: "#231C15", cursor: "pointer", boxShadow: "0 10px 22px rgba(255,138,92,.28)" }}>Начать заново</button>
      </div>
    </div>
  );
}

// helpers
const h1 = { margin: "6px 0 18px", fontSize: 24, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-.5px", color: "#1C1814" };
const sub = { margin: "0 0 16px", fontSize: 14.5, fontWeight: 500, lineHeight: 1.45, color: "#6E6358" };
const card = { background: "#FFFFFF", border: "1.5px solid #EFE6D8", borderRadius: 18, padding: "14px 16px", boxShadow: "0 2px 7px rgba(60,40,20,.05)" };
const inputStyle = { width: "100%", padding: "12px 14px", borderRadius: 14, border: "1.5px solid #E9DFD0", fontSize: 15, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
function row(last) { return { display: "flex", alignItems: "center", gap: 12, padding: "14px 0", borderBottom: last ? "none" : "1px solid #F4EDE2", cursor: "pointer" }; }
function choiceCard(selected, big = false) {
  return {
    display: "flex", alignItems: "center", gap: big ? 12 : 10, padding: big ? "14px 16px" : "12px 14px",
    borderRadius: 16, cursor: "pointer", transition: "transform .12s ease",
    background: selected ? "#FFF2E6" : "#FFFFFF",
    border: selected ? "2px solid #FF8A5C" : "1.5px solid #E9DFD0",
    boxShadow: selected ? "0 6px 16px rgba(255,138,92,.18)" : "0 2px 7px rgba(60,40,20,.05)",
  };
}
function roundBtn(active) {
  return { width: 56, height: 56, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none", fontSize: 24, fontWeight: 900, background: active ? "#FFE9DA" : "#F4EDE2", color: active ? "#F0894A" : "#CFC3B2" };
}
function miniBtn() { return { width: 28, height: 26, borderRadius: 8, background: "#FFFFFF", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 16, fontWeight: 800, color: "#6E6358" }; }
function CheckBox({ checked }) {
  return (
    <div style={{ width: 24, height: 24, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", ...(checked ? { background: "linear-gradient(135deg,#FFC56F,#FF8A5C)", boxShadow: "0 4px 10px rgba(255,138,92,.24)" } : { background: "#F4EDE2", border: "1.5px solid #E4DACB" }) }}>
      {checked && <span style={{ display: "block", width: 9, height: 5, borderLeft: "2px solid #231C15", borderBottom: "2px solid #231C15", transform: "rotate(-45deg) translateY(-1px)" }} />}
    </div>
  );
}
function calorieTarget(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "m" ? 5 : -161);
  const mult = [1.2, 1.375, 1.55, 1.725, 1.9][p.activity] || 1.55;
  let tdee = bmr * mult;
  if (p.goal === "lose") tdee -= 500;
  if (p.goal === "gain") tdee += 300;
  return Math.max(1200, Math.round(tdee));
}
function bigBtn(bg, color) {
  return { minHeight: 96, borderRadius: 26, padding: "16px 14px", border: "none", background: bg, boxShadow: bg.startsWith("linear") ? "0 14px 30px rgba(255,138,92,.3)" : "inset 0 0 0 2px #F0E1CF", fontFamily: "inherit", fontSize: 16, fontWeight: 800, color, cursor: "pointer", lineHeight: 1.3 };
}
