import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { AspectRatio, ImageFile } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates images using the Imagen model.
 * @param prompt The text prompt to generate the image from.
 * @param aspectRatio The desired aspect ratio of the image.
 * @param numberOfImages The number of images to generate.
 * @returns An array of base64 encoded strings of the generated images.
 */
export const generateImage = async (prompt: string, aspectRatio: AspectRatio, numberOfImages: number): Promise<string[]> => {
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt,
    config: {
      numberOfImages,
      outputMimeType: 'image/png',
      aspectRatio,
    },
  });
  
  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error("Image generation failed, no images returned.");
  }

  return response.generatedImages.map(img => img.image.imageBytes);
};

/**
 * Edits an image based on a text prompt using Gemini Flash Image model.
 * @param imageFile The image to edit, including base64 data and mime type.
 * @param prompt The text prompt describing the desired edits.
 * @returns The base64 encoded string of the edited image.
 */
export const editImage = async (imageFile: ImageFile, prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{
      parts: [
        {
          inlineData: {
            data: imageFile.base64,
            mimeType: imageFile.mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    }],
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
  }

  const textResponse = response.text;
  console.error("Image editing failed. Model response text:", textResponse);
  const errorMessage = textResponse
    ? `Image editing failed. The model returned the following text instead of an image: "${textResponse}"`
    : "Image editing failed. The model did not return an image.";

  throw new Error(errorMessage);
};

/**
 * Analyzes an image and returns a text description.
 * @param imageFile The image to analyze.
 * @param prompt An optional prompt to guide the analysis.
 * @returns The text analysis from the model.
 */
export const analyzeImage = async (imageFile: ImageFile, prompt: string): Promise<string> => {
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          inlineData: {
            data: imageFile.base64,
            mimeType: imageFile.mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });
  
  return response.text;
};

/**
 * Generates an image by combining a subject, scene, and style image.
 * @param subjectFile The main subject of the image.
 * @param sceneFile The background/environment for the image.
 * @param styleFile The image providing the artistic style.
 * @param prompt Additional instructions for the combination.
 * @returns The base64 encoded string of the generated image.
 */
export const runImageExperiment = async (
  subjectFile: ImageFile, 
  sceneFile: ImageFile, 
  styleFile: ImageFile, 
  prompt: string
): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{
      parts: [
        { text: "INSTRUCTIONS: Create a new image featuring the subject from the first image, placed within the scene of the second image, and rendered in the artistic style of the third image. " + prompt },
        { text: "SUBJECT:" },
        { 
          inlineData: {
            data: subjectFile.base64,
            mimeType: subjectFile.mimeType,
          }
        },
        { text: "SCENE:" },
        { 
          inlineData: {
            data: sceneFile.base64,
            mimeType: sceneFile.mimeType,
          } 
        },
        { text: "STYLE:" },
        { 
          inlineData: {
            data: styleFile.base64,
            mimeType: styleFile.mimeType,
          }
        },
      ],
    }],
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
  }

  const textResponse = response.text;
  console.error("Image experiment failed. Model response text:", textResponse);
  const errorMessage = textResponse
    ? `Image experiment failed. The model returned the following text instead of an image: "${textResponse}"`
    : "Image experiment failed. The model did not return an image.";

  throw new Error(errorMessage);
};