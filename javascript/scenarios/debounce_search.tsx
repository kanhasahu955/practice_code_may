import { useEffect, useState } from "react";

function PropertySearch() {
  const [query, setQuery] = useState("");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setProperties([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `/api/properties/search?q=${query}`
        );

        const data = await res.json();

        setProperties(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div>
      <input
        placeholder="Search property..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loading && <p>Loading...</p>}

      {properties.map((property) => (
        <div key={property.id}>
          {property.title}
        </div>
      ))}
    </div>
  );
}

export default PropertySearch