"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, IdCard, KeyRound, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import AppHeader from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { getApiErrorMessage, getStoredUser } from "@/services/auth";
import {
  atualizarPerfil,
  atualizarPerfilGuia,
  enviarFotoPerfilGuia,
  obterPerfil,
  obterPerfilGuia,
  trocarSenha,
} from "@/services/dominio";

interface DadosUsuario {
  primeiroNome: string;
  ultimoNome: string;
  email: string;
  telefone: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  senhaAtual: string;
  novaSenha: string;
}

export default function Configuracoes() {
  const router = useRouter();
  const [dados, setDados] = useState<DadosUsuario>({
    primeiroNome: "",
    ultimoNome: "",
    email: "",
    telefone: "",
    endereco: "",
    cidade: "",
    estado: "",
    cep: "",
    senhaAtual: "",
    novaSenha: "",
  });

  const [salvando, setSalvando] = useState(false);
  const [aba, setAba] = useState("dados");
  const [ehGuia, setEhGuia] = useState(false);
  const [bio, setBio] = useState("");
  const [idiomas, setIdiomas] = useState("");
  const [cidadeGuia, setCidadeGuia] = useState("");
  const [estadoGuia, setEstadoGuia] = useState("");
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const [erroPerfil, setErroPerfil] = useState<string | null>(null);

  useEffect(() => {
    obterPerfil()
      .then((user) => {
        const [primeiroNome, ...resto] = user.nomeCompleto.split(" ");
        setDados((prev) => ({
          ...prev,
          primeiroNome,
          ultimoNome: resto.join(" "),
          email: user.email,
          telefone: user.telefone,
          endereco: user.endereco,
          cidade: user.cidade,
          estado: user.estado,
          cep: user.cep,
        }));
      })
      .catch(() => undefined);
    if (getStoredUser()?.tipo === "GUIA") {
      setEhGuia(true);
      obterPerfilGuia()
        .then((perfil) => {
          setBio(perfil.bio || "");
          setIdiomas(perfil.idiomas.join(", "));
          setCidadeGuia(perfil.cidade || "");
          setEstadoGuia(perfil.estado || "");
        })
        .catch((error) => {
          const texto = getApiErrorMessage(error, "Não foi possível carregar o perfil público.");
          setErroPerfil(
            texto === "Failed to fetch" ? "Não foi possível carregar o perfil público." : texto
          );
        });
    }
  }, []);

  const handleChange = (campo: keyof DadosUsuario) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDados((prev) => ({ ...prev, [campo]: e.target.value }));
    setMensagem(null);
  };

  const handleSalvar = async () => {
    setSalvando(true);
    setMensagem(null);
    try {
      const nomeCompleto = `${dados.primeiroNome} ${dados.ultimoNome}`.trim();
      await atualizarPerfil({
        nomeCompleto,
        email: dados.email,
        telefone: dados.telefone,
        endereco: dados.endereco,
        cidade: dados.cidade,
        estado: dados.estado,
        cep: dados.cep,
      });
      setMensagem({ tipo: "sucesso", texto: "Dados salvos com sucesso." });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Erro ao salvar. Tente novamente.") });
    } finally {
      setSalvando(false);
    }
  };

  const handleAtualizarSenha = async () => {
    if (!dados.senhaAtual || !dados.novaSenha) {
      setMensagem({ tipo: "erro", texto: "Informe a senha atual e a nova senha." });
      return;
    }
    setSalvando(true);
    setMensagem(null);
    try {
      await trocarSenha(dados.senhaAtual, dados.novaSenha);
      setDados((prev) => ({ ...prev, senhaAtual: "", novaSenha: "" }));
      setMensagem({ tipo: "sucesso", texto: "Senha atualizada." });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não foi possível atualizar a senha.") });
    } finally {
      setSalvando(false);
    }
  };

  const handleSalvarGuia = async () => {
    setSalvando(true);
    setMensagem(null);
    try {
      await atualizarPerfilGuia({
        bio,
        idiomas: idiomas
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        cidade: cidadeGuia,
        estado: estadoGuia,
      });
      setMensagem({ tipo: "sucesso", texto: "Perfil público atualizado." });
    } catch (error) {
      setMensagem({
        tipo: "erro",
        texto: getApiErrorMessage(error, "Não foi possível atualizar o perfil público."),
      });
    } finally {
      setSalvando(false);
    }
  };

  const handleFotoGuia = async (arquivo?: File) => {
    if (!arquivo) return;
    try {
      await enviarFotoPerfilGuia(arquivo);
      setMensagem({ tipo: "sucesso", texto: "Foto atualizada." });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não foi possível enviar a foto.") });
    }
  };

  const trocarAba = (valor: string) => {
    setAba(valor);
    setMensagem(null);
  };

  const abaTrigger =
    "h-auto min-h-11 flex-col gap-1 whitespace-normal rounded-xl px-2 py-2 text-center text-xs font-semibold leading-tight text-[#1F3A66] hover:bg-[#1F3A66]/5 focus-visible:ring-[#F27420] data-[state=active]:bg-[#1F3A66] data-[state=active]:text-white data-[state=active]:shadow-sm sm:flex-row sm:gap-2 sm:text-sm";

  const campo = (label: string, campoKey: keyof DadosUsuario, tipo: string = "text", className: string = "") => (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={campoKey}>{label}</Label>
      <Input id={campoKey} type={tipo} value={dados[campoKey]} onChange={handleChange(campoKey)} />
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f4f6] font-sans">
      <AppHeader activePage="configuracoes" />

      <main className="mx-auto w-full max-w-[860px] space-y-5 p-4 md:p-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-[#1F3A66]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>

        <div>
          <h1 className="text-2xl font-bold text-[#1F3A66]">Configurações</h1>
          <p className="text-sm text-muted-foreground">
            {ehGuia
              ? "Conta, senha e o perfil que o turista vê no roteiro"
              : "Seus dados, senha e preferências da conta"}
          </p>
        </div>

        <Tabs value={aba} onValueChange={trocarAba} className="space-y-4">
          <TabsList
            className={cn(
              "grid h-auto w-full rounded-2xl bg-white p-1 shadow-sm",
              ehGuia ? "grid-cols-3" : "grid-cols-2"
            )}
          >
            <TabsTrigger value="dados" className={abaTrigger}>
              <UserRound className="h-4 w-4 shrink-0" />
              Dados pessoais
            </TabsTrigger>
            <TabsTrigger value="senha" className={abaTrigger}>
              <KeyRound className="h-4 w-4 shrink-0" />
              Senha
            </TabsTrigger>
            {ehGuia && (
              <TabsTrigger value="perfil" className={abaTrigger}>
                <IdCard className="h-4 w-4 shrink-0" />
                Perfil público
              </TabsTrigger>
            )}
          </TabsList>

          {mensagem && (
            <p
              role="status"
              className={`rounded-xl px-4 py-3 text-sm font-medium ${
                mensagem.tipo === "sucesso" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
              }`}
            >
              {mensagem.texto}
            </p>
          )}

          <TabsContent value="dados" className="mt-0">
            <Card className="shadow-sm">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F3A66]/10 text-[#1F3A66]">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-lg text-[#1F3A66]">Dados pessoais</CardTitle>
                  <p className="text-sm text-muted-foreground">Como o GoGuia se comunica com você</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {campo("Primeiro nome", "primeiroNome")}
                  {campo("Último nome", "ultimoNome")}
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {campo("E-mail", "email", "email")}
                  {campo("Telefone", "telefone", "tel")}
                </div>
                {campo("Endereço", "endereco")}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  {campo("Cidade", "cidade")}
                  {campo("Estado", "estado")}
                  {campo("CEP", "cep")}
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={handleSalvar}
                    disabled={salvando}
                    className="rounded-full bg-[#F27420] font-bold hover:bg-[#d65f15]"
                  >
                    {salvando ? "Salvando..." : "Salvar dados"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="senha" className="mt-0">
            <Card className="shadow-sm">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F3A66]/10 text-[#1F3A66]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-lg text-[#1F3A66]">Senha</CardTitle>
                  <p className="text-sm text-muted-foreground">Troque a senha da conta sem sair desta tela</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {campo("Senha atual", "senhaAtual", "password")}
                  {campo("Nova senha", "novaSenha", "password")}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => router.push("/esqueci-senha")}
                    className="text-sm font-semibold text-[#1F3A66] underline-offset-4 hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                  <Button
                    onClick={handleAtualizarSenha}
                    disabled={salvando || !dados.senhaAtual || !dados.novaSenha}
                    className="rounded-full bg-[#1F3A66] font-bold hover:bg-[#152847]"
                  >
                    {salvando ? "Atualizando..." : "Atualizar senha"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {ehGuia && (
            <TabsContent value="perfil" className="mt-0">
              <Card className="overflow-hidden shadow-sm">
                <div className="bg-[#1F3A66] px-6 py-5 text-white">
                  <CardTitle className="text-2xl text-white">Perfil público</CardTitle>
                  <p className="mt-1 text-sm text-white/90">O que o turista vê quando abre o seu nome no roteiro.</p>
                </div>
                <CardContent className="space-y-4 pt-6">
                  {erroPerfil && (
                    <p role="status" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                      {erroPerfil}
                    </p>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      placeholder="Conte de onde você é e o que torna o passeio especial."
                      className="min-h-28"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="idiomas">Idiomas (separados por vírgula)</Label>
                    <Input id="idiomas" value={idiomas} onChange={(event) => setIdiomas(event.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cidadeGuia">Cidade</Label>
                      <Input id="cidadeGuia" value={cidadeGuia} onChange={(event) => setCidadeGuia(event.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="estadoGuia">Estado</Label>
                      <Input id="estadoGuia" value={estadoGuia} onChange={(event) => setEstadoGuia(event.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fotoGuia">Foto do perfil</Label>
                    <Input
                      id="fotoGuia"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => handleFotoGuia(event.target.files?.[0])}
                    />
                  </div>
                  <Button
                    onClick={handleSalvarGuia}
                    disabled={salvando}
                    className="rounded-full bg-[#F27420] font-bold hover:bg-[#d65f15]"
                  >
                    {salvando ? "Salvando..." : "Salvar perfil público"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
}
