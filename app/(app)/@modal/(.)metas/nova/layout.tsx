import { Modal } from "@/components/Modal";

// Limite de gastos aberto a partir do Painel: janela no computador, folha que sobe no celular.
export default function NovoLimiteModalLayout({ children }: { children: React.ReactNode }) {
  return <Modal label="Limite de gastos">{children}</Modal>;
}
