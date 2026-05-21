import { useEffect, useState } from "react";

function App() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  async function fetchUsers() {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const res = await fetch(
        `https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=10`
      );

      const data = await res.json();

      if (data.length === 0) {
        setHasMore(false);
      } else {
        setUsers(prev => [...prev, ...data]);
      }
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchUsers();
  }, [page]);

  useEffect(() => {
    function handleScroll() {
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 100;

      if (bottom && !loading) {
        setPage(prev => prev + 1);
      }
    }

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [loading]);

  return (
    <div>
      <h1>Infinite Scroll</h1>

      {users.map(user => (
        <div key={user.id}>
          <h3>{user.title}</h3>
        </div>
      ))}

      {loading && <p>Loading...</p>}

      {!hasMore && <p>No more data</p>}
    </div>
  );
}

export default App;