import { TopAppBar } from "@/components/app/top-app-bar";

import { NewRecipeForm } from "./new-recipe-form";

export default function NewRecipePage() {
  return (
    <>
      <TopAppBar title="Resep baru" />
      <main className="mx-auto w-full max-w-lg px-6 pb-32 pt-6">
        <NewRecipeForm />
      </main>
    </>
  );
}
