"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import Header from "@/components/Header";
import SearchInput from "@/components/SearchInput";
import StartSearch from "@/components/StartSearch";
import ErrorComponent from "@/components/ErrorComponent";
import Movies from "@/components/Movies";

export default function HomePage() {

  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [movies, setMovies] = useState<any[]>([]);
  const [error, setError] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  const API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY;


 useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 500);
    return () => clearTimeout(timer);
  }, [query]);

    useEffect(() => {
    if (!debouncedQuery.trim()) {
      setMovies([]);
      setError(false);
      return;
    }
    fetchMovies(debouncedQuery);
  }, [debouncedQuery]);

  const fetchMovies = async (q: string) => {
    try {
      const res = await axios.get("https://www.omdbapi.com/", {
        params: { apikey: API_KEY, s: q },
      });

      if (res.data.Search) {
        setMovies(res.data.Search || []);
        setError(false);
      } else {
        setMovies([]);
        setError(true);
      }
    } catch (err) {
      console.error("Error fetching movies:", err);
      setMovies([]);
      setError(true);
    }
  };

    const handleSetQuery = (val: string) => {
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set("q", val);
    } else {
      params.delete("q");
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="mainContainer">
      <Header/>
      <SearchInput query={query} setQuery={handleSetQuery} onSearch={() => fetchMovies(query)} />
      {!query ? 
      (
        <StartSearch />
      ) : error ? (
        <ErrorComponent message="No movies found. Try another search." />
      ) : 
      (
        <Movies movies={movies} />
      )}
    </div>
  );
}
