import { notFound } from "next/navigation";
import { getCategory, listSubcategories } from "@/lib/data";
import { suggestedSubcategories } from "@/lib/category-icons";
import { archiveCategoryAction } from "@/app/actions";
import { CategoryForm, SubcategoryManager } from "@/components/SettingsForms";
import { SettingsTopBar } from "@/components/SettingsVisuals";
import { DeleteButton } from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

/** Detalhes de uma categoria: nome e ícone, subcategorias e remover. */
export default async function Categoria({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [category, allSubs] = await Promise.all([getCategory(Number(id)), listSubcategories()]);
  if (!category) notFound();
  const subs = allSubs.filter((s) => s.categoryId === category.id);

  return (
    <div className="pb-8 lg:mx-auto lg:max-w-2xl">
      <SettingsTopBar title="Categoria" back="/configuracoes/categorias" />

      <div className="space-y-4">
        <CategoryForm category={category} subCount={subs.length} />

        <section className="mx-3 rounded-[20px] bg-surface lg:mx-0">
          <div className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-2">
            <h2 className="text-[15px] font-semibold">Subcategorias</h2>
            <span className="num text-[13px] text-ink-3">{subs.length}</span>
          </div>
          <SubcategoryManager
            categoryId={category.id}
            categoryEmoji={category.emoji}
            subs={subs.map(({ id, name, emoji }) => ({ id, name, emoji }))}
            suggestions={suggestedSubcategories(category.name)}
          />
        </section>

        <div className="mx-3 rounded-[20px] bg-surface px-4 pt-4 lg:mx-0">
          <h2 className="text-[15px] font-semibold">Remover categoria</h2>
          <p className="mt-1 mb-3 text-[14px] text-ink-2">
            Ela sai das opções do lançamento, com as subcategorias. Os gastos antigos continuam com ela nos meses e nas estatísticas.
          </p>
          <DeleteButton action={archiveCategoryAction} fields={{ id: String(category.id) }} label="Remover categoria" confirmLabel="Remover" />
        </div>
      </div>
    </div>
  );
}
