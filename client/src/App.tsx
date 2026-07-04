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
  const [editId, setEditId] = useState<string | null>(null);
const [editText, setEditText] = useState("");
  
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
      createdAt: serverTimestamp(),
    });
    setTask("");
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


<div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
  <div className="w-full max-w-sm p-6 bg-white rounded-xl shadow-md">



     
        <h1 className="text-2xl font-bold mb-6">ログイン</h1>

        <input
        className="w-full border px-3 py-2 rounded mb-3"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <input
         className="w-full border px-3 py-2 rounded mb-4"
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

       <br /><br />





      <button 
       className="w-full bg-blue-500 text-white py-2 rounded mb-2 hover:bg-blue-600"
      onClick={login}>ログイン
 

      </button>
        <button 
        className="w-full bg-gray-200 py-2 rounded hover:bg-gray-300"
        onClick={signup}>新規登録</button>  
      </div>
      </div>
    );
  }

  // ✅ ログイン後画面
  return (
    <div className="min-h-screen flex justify-center bg-gradient-to-br from-blue-100 via-white to-purple-100">
  <div className="w-full max-w-md mt-10 p-6 bg-white rounded-xl shadow-md">
      <h1 className="mb-2 text-center text-4xl font-extrabold text-blue-600">✅ToDoアプリ</h1>

      <p className="mb-6 text-center text-gray-500">ログイン中：{user.email}</p>

<p className="mb-4 text-center text-sm text-gray-500">
  完了 {tasks.filter((t) => t.completed).length} / {tasks.length}
</p>

<div className="flex justify-end mb-4">
      <button 
      className="mb-5 rounded-lg bg-red-500 px-4 py-2 text-white transition hover:bg-red-600"
      onClick={logout}>ログアウト</button>
</div>
      

<div className="flex gap-2 mb-4">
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





      <button 
      className="bg-blue-500 text-white px-4 rounded-lg hover:bg-blue-600"
      onClick={addTask}>追加</button>

</div>


{editId && (
  <div className="mb-4 flex gap-2">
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
       {tasks.map((t) => (
  <li key={t.id} 
  className="mb-4 
  flex items-center justify-between
  rounded-2xl 
  border border-gray-100 
  bg-white p-4 shadow-md 
  transition-all 
  hover:-translate-y-1 
  hover:shadow-xl">
    
    <span
     className={t.completed ? "text-gray-400 line-through" : "text-gray-800"}
      style={{
        textDecoration: t.completed ? "line-through" : "none",
      }}
    >
      {t.text}
    </span>

<span className="text-xs text-gray-400">
    {t.createdAt?.toDate?.().toLocaleString()}
  </span>

<div className="flex gap-2">
    <button 
    className={`rounded-lg px-3 py-1 text-white ${
    t.completed
      ? "bg-yellow-500 hover:bg-yellow-600"
      : "bg-green-500 hover:bg-green-600"
  }`}
    onClick={() => toggleTask(t.id, t.completed)}>
      {t.completed ? "未完了に戻す" : "完了"}
    </button>



<button
  className="rounded-lg bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
  onClick={() => {
    setEditId(t.id);
    setEditText(t.text);
  }}
>
  編集
</button>



    <button 
    className="rounded-lg bg-red-500 px-3 py-1 text-white hover:bg-red-600"
    onClick={() => deleteTask(t.id)}>
      削除
    </button>
</div>
  </li>
))}
      </ul>
    </div>
    </div>
  );
}











