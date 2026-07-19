import { deleteDoc, doc } from "firebase/firestore";
const deleteTask = async (id: string) => {
  await deleteDoc(doc(db, "tasks", id));
};

import { updateDoc } from "firebase/firestore";

const toggleTask = async (id: string, current: boolean) => {
  await updateDoc(doc(db, "tasks", id), {
    completed: !current,
  });
};


import { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";



import {
  addDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState<any>(null);

  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [editId, setEditId] = useState<string | null>(null);
const [editText, setEditText] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  // 🔐 ログイン状態監視
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  // 📦 FirestoreからToDo取得
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "tasks"),
      where("uid", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setTasks(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsub();
  }, [user]);

  // ➕ ToDo追加
 const addTask = async () => {
    if (!task || !user) return;

   await addDoc(collection(db, "tasks"), {
  text: task,
  uid: user.uid,
  completed: false,
  dueDate: dueDate,
  createdAt: serverTimestamp(),
});
    setTask("");
    setDueDate("");
  };

const updateTask = async () => {
  if (!editId) return;

  await updateDoc(doc(db, "tasks", editId), {
    text: editText,
  });

  setEditId(null);
  setEditText("");
};


  // 🔑 ログイン
  const login = async () => {
  console.log("LOGIN CLICKED");

  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("成功");
  } catch (e) {
    console.log("ERROR:", e);
    alert("失敗");
  }
};

  // 🆕 新規登録
  const signup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      alert("登録成功");
    } catch (e) {
      console.error(e);
      alert("登録失敗");
    }
  };

  // 🚪 ログアウト
  const logout = () => {
    signOut(auth);
  };

  // 👤 未ログイン画面
 if (!user) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-sky-300 to-indigo-400 px-4">

      <div className="
        w-full max-w-md
        rounded-3xl
        bg-white/90
        backdrop-blur
        p-8
        shadow-2xl
        border border-white/50
      ">

        <div className="text-center mb-8">

          <div className="
            mx-auto mb-4
            flex h-20 w-20
            items-center justify-center
            rounded-full
            bg-blue-500
            text-4xl
            shadow-lg
          ">
            ✅
          </div>

          <h1 className="
            text-3xl
            font-extrabold
            text-blue-600
          ">
            青い箱 ToDo
          </h1>

          <p className="mt-2 text-gray-500">
            あなた専用のタスク管理アプリ
          </p>

        </div>


        <div className="space-y-4">

          <input
            className="
              w-full
              rounded-xl
              border
              border-gray-200
              px-4
              py-3
              outline-none
              transition
              focus:border-blue-500
              focus:ring-4
              focus:ring-blue-200
            "
            placeholder="メールアドレス"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />


          <input
            className="
              w-full
              rounded-xl
              border
              border-gray-200
              px-4
              py-3
              outline-none
              transition
              focus:border-blue-500
              focus:ring-4
              focus:ring-blue-200
            "
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />

{/* ここに追加 */}
<button
  className="
    w-full
    rounded-xl
    bg-green-500
    py-3
    font-bold
    text-white
    transition
    hover:bg-green-600
  "
  onClick={() => {
    setEmail("demo@aoihako.com");
    setPassword("demo123");
  }}
>
  デモアカウントを入力
</button>

          <button
            className="
              w-full
              rounded-xl
              bg-blue-600
              py-3
              font-bold
              text-white
              shadow-lg
              transition
              hover:bg-blue-700
              hover:-translate-y-1
              active:scale-95
            "
            onClick={login}
          >
            ログイン
          </button>


          <button
            className="
              w-full
              rounded-xl
              bg-gray-100
              py-3
              font-bold
              text-gray-700
              transition
              hover:bg-gray-200
              active:scale-95
            "
            onClick={signup}
          >
            新規登録
          </button>

        </div>


        <p className="
          mt-8
          text-center
          text-xs
          text-gray-400
        ">
          Created by 青い箱
        </p>

      </div>

    </div>
  );
}




const filteredTasks = tasks
  .filter((t) =>
    t.text.toLowerCase().includes(search.toLowerCase())
  )
  .filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });
 const today = new Date()
  .toISOString()
  .split("T")[0];
  // ✅ ログイン後画面
  return (
    <div className={`
min-h-screen
flex
justify-center
px-4
transition
duration-500
${darkMode
? "bg-gray-900"
: "bg-gradient-to-br from-blue-100 via-sky-50 to-indigo-100"}
`}>
  <div
className={`
  w-full
  max-w-xl
  mt-10
  mb-10
  p-6
  sm:p-8
  backdrop-blur
  rounded-3xl
  shadow-2xl
  border
  border-white
  ${
    darkMode
    ? "bg-gray-800 text-white"
    : "bg-white/90 text-gray-800"
  }
`}
>
      <h1 className="
mb-2
text-center
text-3xl
sm:text-5xl
font-black
text-transparent
bg-clip-text
bg-gradient-to-r
from-blue-600
to-cyan-400
">
✅ 青い箱 ToDo
</h1>

      <p className="mb-6 text-center text-gray-500">ログイン中：{user.email}</p>

<p className="mb-4 text-center text-sm text-gray-500">
  完了 {tasks.filter((t) => t.completed).length} / {tasks.length}
</p>

<div className="flex justify-center sm:justify-end mb-4">
  <button
className={`
mr-2
h-10
rounded-xl
px-4
transition
${
darkMode
? "bg-yellow-400 text-gray-900"
: "bg-gray-800 text-white"
}
`}
onClick={() => setDarkMode(!darkMode)}
>
{darkMode ? "☀️" : "🌙"}
</button>
      <button 
className="
h-10
rounded-xl
bg-red-500
px-4
text-white
transition
hover:bg-red-600
"
onClick={logout}
>
ログアウト
</button>
</div>
      
<input
className={`
mb-4
w-full
rounded-lg
border
px-4
py-2
outline-none
${
darkMode
?
"bg-gray-700 text-white border-gray-600 placeholder-gray-400"
:
"bg-white text-gray-800 border-gray-300"
}
`}

  type="text"
  placeholder="🔍 タスクを検索"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>
<div className="mb-4 flex gap-2">
  <button
  onClick={() => setFilter("all")}
  className={`
    rounded-lg
    px-3
    py-2
    transition
    ${
      filter === "all"
        ? "bg-blue-600 text-white"
        : darkMode
        ? "bg-gray-700 text-gray-200"
        : "bg-gray-200 text-gray-800"
    }
  `}
>
  すべて
</button>

  <button
    onClick={() => setFilter("active")}
   className={`
rounded-lg
px-3
py-2
transition
${
filter === "active"
? "bg-blue-600 text-white"
: darkMode
? "bg-gray-700 text-gray-200"
: "bg-gray-200 text-gray-800"
}
`}
  >
    未完了
  </button>

  <button
  onClick={() => setFilter("completed")}
  className={`
    rounded-lg
    px-3
    py-2
    transition
    ${
      filter === "completed"
        ? "bg-blue-600 text-white"
        : darkMode
        ? "bg-gray-700 text-gray-200"
        : "bg-gray-200 text-gray-800"
    }
  `}
>
  完了
</button>
</div>


<p className="text-sm text-gray-500 mb-4">
  {filteredTasks.length} 件見つかりました
</p>



<div className="
flex
flex-col
sm:flex-row
items-stretch
gap-3
mb-6
bg-blue-50
p-4
rounded-3xl
">
      <input
      onKeyDown={(e) => {
  if (e.key === "Enter") {
    addTask();
  }
}}
        className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-300"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="タスクを入力"
      />
      <input
  type="date"
  className="
w-full
sm:w-auto
rounded-lg
bg-blue-500
px-4
py-2
text-white
hover:bg-blue-600
"
  value={dueDate}
  onChange={(e) => setDueDate(e.target.value)}
/>




      <button 
      className="bg-blue-500 text-white px-4 rounded-lg hover:bg-blue-600"
      onClick={addTask}>追加</button>

</div>


{editId && (
  <div className="mb-4 flex flex-wrap gap-2">
    <input
      className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
      value={editText}
      onChange={(e) => setEditText(e.target.value)}
    />

    <button
      onClick={updateTask}
      className="rounded-lg bg-green-500 px-4 py-2 text-white hover:bg-green-600"
    >
      更新
    </button>

    <button
      onClick={() => setEditId(null)}
      className="rounded-lg bg-gray-400 px-4 py-2 text-white"
    >
      キャンセル
    </button>
  </div>
)}



   <ul>
  {filteredTasks.map((t) => (
    <li key={t.id} 
   className={`
mb-4
flex
flex-col
gap-3
rounded-3xl
p-5
shadow-lg
transition
hover:-translate-y-1
hover:shadow-2xl
${
darkMode
?
"bg-gray-700 border-gray-600"
:
"bg-white border-gray-100"
}
`}
>
<div className="flex-1">
  <p className={`
    break-all
    font-medium
    ${t.completed 
? "text-gray-400 line-through"
: darkMode
? "text-white"
: "text-gray-800"}
  `}>
    {t.text}
  </p>

  <p className="text-xs text-gray-400 mt-1">
    {t.createdAt?.toDate?.().toLocaleString()}
  </p>

  {t.dueDate && (
    <p
      className={
        t.dueDate < today && !t.completed
          ? "text-xs text-red-500"
          : "text-xs text-blue-500"
      }
    >
      {t.dueDate < today && !t.completed
        ? "⚠️期限切れ "
        : "期限："}
      {t.dueDate}
    </p>
  )}
</div>
<div className="flex flex-wrap gap-2 mt-3 sm:mt-0"> 
 <button
  className={`rounded-lg px-3 py-1 text-white ${
    t.completed
      ? "bg-yellow-500 hover:bg-yellow-600"
      : "bg-green-500 hover:bg-green-600"
  }`}
  onClick={() => toggleTask(t.id, t.completed)}
>
  {t.completed ? "未完了に戻す" : "完了"}
</button>
<button className="rounded-lg bg-blue-500 px-3 py-1 text-white hover:bg-blue-600" onClick={() => 
  { setEditId(t.id); setEditText(t.text); }} > 編集
   </button>

<button className="rounded-lg bg-red-500 px-3 
py-1 text-white hover:bg-red-600" onClick={() => 
  deleteTask(t.id)}> 削除
   </button> 
   </div> 
   </li>
   ))}

</ul>
      <footer className="mt-10 border-t pt-6 text-center text-sm text-gray-400">
    Created by 青い箱
</footer>
    </div>
    </div>
  );
}











