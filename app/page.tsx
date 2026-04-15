"use client";

import { useState } from "react";
import UserForm, { FormValues } from "@/components/UserForm";
import Results from "@/components/Results";

export default function Home() {
  const [results, setResults] = useState<FormValues | null>(null);

  return (
    <main className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        {!results && (
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-white tracking-tight">
              Where do you rank?
            </h1>
            <p className="text-white/50 mt-2 text-base max-w-sm mx-auto">
              Enter your PRs and see how you compare to the general population, adjusted for age and gender.
            </p>
          </div>
        )}

        {results ? (
          <Results values={results} onReset={() => setResults(null)} />
        ) : (
          <UserForm onSubmit={setResults} />
        )}

        <p className="text-center text-white/20 text-xs mt-10">
          Rankings based on ExRx/NSCA strength standards, RunRepeat race data, and ACSM fitness guidelines.
        </p>
      </div>
    </main>
  );
}
