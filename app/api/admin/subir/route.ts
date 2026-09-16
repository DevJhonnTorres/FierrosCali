import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { blobConfigurado } from "@/lib/almacen-datos";
import { haySesion } from "@/lib/admin-auth";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const TAMANO_MAXIMO = 8 * 1024 * 1024;

/**
 * Entrega el permiso para que el navegador suba la foto directamente al
 * almacenamiento. Así la imagen no pasa por la función serverless, que tiene
 * un tope de tamaño muy por debajo del de una foto de cámara.
 */
export async function POST(request: Request) {
  if (!blobConfigurado()) {
    return NextResponse.json(
      { error: "Falta configurar el almacenamiento de fotos (BLOB_READ_WRITE_TOKEN)." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const respuesta = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        // El permiso se emite solo con sesión de administrador abierta.
        if (!(await haySesion())) throw new Error("No autorizado");
        return {
          allowedContentTypes: TIPOS_PERMITIDOS,
          maximumSizeInBytes: TAMANO_MAXIMO,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // El formulario guarda la URL al enviar, así que acá no hay nada que hacer.
      },
    });
    return NextResponse.json(respuesta);
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "No se pudo subir la foto";
    return NextResponse.json({ error: mensaje }, { status: mensaje === "No autorizado" ? 401 : 400 });
  }
}
