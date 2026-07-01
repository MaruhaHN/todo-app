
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
} from "firebase/firestore";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [user, setUser] = useState<any>(null);

  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);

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
    });

    setTask("");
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
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h1>ログイン</h1>

        <input
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <input
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <br /><br />

        <button onClick={login}>ログイン</button>
        <button onClick={signup}>新規登録</button>
      </div>
    );
  }

  // ✅ ログイン後画面
  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>ToDoアプリ</h1>

      <p>ログイン中：{user.email}</p>

      <button onClick={logout}>ログアウト</button>

      <br /><br />

      <input
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="タスクを入力"
      />

      <button onClick={addTask}>追加</button>

      <ul>
       {tasks.map((t) => (
  <li key={t.id} style={{ display: "flex", gap: "10px" }}>
    
    <span
      style={{
        textDecoration: t.completed ? "line-through" : "none",
      }}
    >
      {t.text}
    </span>

    <button onClick={() => toggleTask(t.id, t.completed)}>
      {t.completed ? "未完了に戻す" : "完了"}
    </button>

    <button onClick={() => deleteTask(t.id)}>
      削除
    </button>

  </li>
))}
      </ul>
    </div>
  );
}
