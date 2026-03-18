import { useState } from "react";

export default function DrugSearch() {
  const [search, setSearch] = useState("");
  const [drugs, setDrugs] = useState<any[]>([]);

  const handleSearch = async () => {
    const res = await fetch(`/api/drug-search?q=${search}`);
    const data = await res.json();
    setDrugs(data);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">
        Drug & Chemical Intelligence
      </h1>

      {/* SEARCH BOX */}
      <div className="flex gap-3">
        <input
          className="border p-3 rounded w-full"
          placeholder="Search chemical (ex: Paracetamol, CH3COOH)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-6 rounded"
        >
          Search
        </button>
      </div>

      {/* RESULTS */}
      <div className="space-y-4">
        {drugs.map((drug, i) => (
          <div key={i} className="border rounded-lg p-4 shadow">
            <h2 className="text-xl font-bold">{drug.chemical}</h2>

            <p><b>Purpose:</b> {drug.use}</p>
            <p><b>Category:</b> {drug.type}</p>

            <p className="mt-2 font-semibold">Used in Tablets:</p>
            <ul className="list-disc ml-6">
              {drug.tablets.map((t: string, idx: number) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}