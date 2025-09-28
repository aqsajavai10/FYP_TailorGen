"use client"

import { DialogFooter } from "@/components/ui/dialog"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AIzaSyD7pXJV6jNXDkulgn25vFWonsUtdMu2nA4")

enum CustomizeStep {
  ProductType = 0,
  Keywords = 1,
  Color = 2,
  Summary = 3,
}

const productTypes = [
  { value: "t-shirt", label: "T-Shirt" },
  { value: "hoodie", label: "Hoodie" },
  { value: "sweatshirt", label: "Sweatshirt" },
  { value: "tank-top", label: "Tank Top" },
  { value: "polo", label: "Polo Shirt" },
]

const colorOptions = [
  { value: "black", label: "Black" },
  { value: "white", label: "White" },
  { value: "navy", label: "Navy Blue" },
  { value: "gray", label: "Gray" },
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
  { value: "blue", label: "Blue" },
  { value: "yellow", label: "Yellow" },
  { value: "purple", label: "Purple" },
  { value: "pink", label: "Pink" },
]

export default function CustomizePage() {
  const [currentStep, setCurrentStep] = useState<CustomizeStep>(CustomizeStep.ProductType)
  const [isDialogOpen, setIsDialogOpen] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [productType, setProductType] = useState<string>("")
  const [keywords, setKeywords] = useState<string[]>(["", "", "", "", ""])
  const [color, setColor] = useState<string>("")
  const [finalPrompt, setFinalPrompt] = useState<string>("")
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    setIsDialogOpen(true)
  }, [])

  const handleKeywordChange = (index: number, value: string) => {
    const newKeywords = [...keywords]
    newKeywords[index] = value
    setKeywords(newKeywords)
  }

  const generateFinalPrompt = async () => {
    const filteredKeywords = keywords.filter((keyword) => keyword.trim() !== "")

    if (filteredKeywords.length === 0 || !productType || !color) {
      setFinalPrompt("Please complete all steps to generate a prompt.")
      return
    }

    try {
      setIsGenerating(true)
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })
      // const prompt = `Create a detailed clothing design description for a ${color} ${productType}.
      //   Incorporate these elements: ${filteredKeywords.join(", ")}.
      //   Include specific design features, color combinations, fabric suggestions, and styling tips.`

      //       const prompt = `Create a detailed prompt for a clothing design description for a ${color} ${productType}.
      //  Incorporate these elements: ${filteredKeywords.join(", ")} in the prompt.
      //  Return a proper prompt that i will be giving to a image generator that will generate a image based on this design, provifde a detailed design on the elements: ${filteredKeywords.join(
      //    ", "
      //  )} in the prompt `;

      const prompt = `You are an AI assistant tasked with generating a detailed and descriptive prompt. This prompt will be given to an AI image generator (like Midjourney, Stable Diffusion, DALL-E, etc.) to create **an image of a graphic design itself**, suitable for printing. **Critically, do NOT show the design on a mockup, T-shirt, or any clothing item.** The image should be of the isolated artwork.

**Objective:** Create an image generation prompt for a **standalone graphic design artwork**. The theme is inspired by its potential use on a ${color} ${productType}, and it must visually incorporate the following key elements.

**Key Design Elements to Feature:** The prompt must vividly describe the artwork, focusing on how these elements are central to the composition: **${filteredKeywords.join(", ")}**.

**Instructions for the Prompt Generation:**

1.  **Core Artwork Description:** Clearly describe the main subject, scene, or elements of the graphic design as a piece of art.
2.  **Element Integration:** Detail *specifically* how each element (${filteredKeywords.join(", ")}) is part of the artwork. Describe its appearance, style, color, placement within the composition, and interaction with other elements. Ensure the design is **'Clear'** as requested.
3.  **Artistic Style:** Specify the artistic style for the graphic itself (e.g., **Pixar style**, illustration, vector art, watercolor, graphic novel panel, retro cartoon, minimalist line art).
4.  **Color Palette & Contrast:** Describe the key colors used in the artwork. Mention how the design elements, like the **'Blue Supra'**, stand out. Consider contrast, especially imagining it might eventually be placed on a **'${color}'** background (but do *not* show that background).
5.  **Composition & Layout:** Describe the arrangement of elements (e.g., dynamic composition showing the **'zooming car'** and **'racing through tokyo streets'**, centered, asymmetrical, contained within a specific shape if applicable).
6.  **Background of the Artwork:** Specify the background *for the design itself* (e.g., **transparent background**, clean white background, solid color, no background). **This must be the background of the artwork, NOT a product.**
7.  **Image Quality Keywords:** Include terms that encourage detail and clarity suitable for a standalone graphic (e.g., "highly detailed," "clean lines," "sharp focus," "4K," "print quality vector," "isolated design element").

**Output Requirement:** Generate **only the text of the image prompt itself**. Do not include any conversational text, introductions, or explanations in your response. The output should be ready to be directly copied and pasted into an image generator.

**Example Structure (Guide Only):** "[Artistic Style, e.g., Pixar style] graphic design artwork featuring [detailed description of the 'Blue Supra', 'zooming car', 'racing through tokyo streets' integrating ${filteredKeywords.join(", ")} with specifics on placement/action/color/etc.], dynamic composition, [notes on color palette and clarity], isolated on a [background description, e.g., transparent background], [quality keywords like 'clean lines', 'print quality']."`

      const result = await model.generateContent(prompt)
      const response = await result.response
      setFinalPrompt(response.text())
    } catch (error) {
      console.error("Generation error:", error)
      setFinalPrompt("Error generating design description. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const generateImage = async () => {
    if (!finalPrompt) {
      alert("Please generate a design description first")
      return
    }

    try {
      // Set loading state
      setIsGenerating(true)

      // Log the prompt being used for image generation
      console.log("Generating image with prompt:", finalPrompt)

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // For demo purposes, just set a placeholder image
      // This will be replaced with actual API call later
      setGeneratedImageUrl("/placeholder.svg?height=512&width=512")

      // TODO: Replace with actual API call:
      // const response = await fetch('/api/generate-image', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ prompt: finalPrompt }) // Using the current prompt from the text field
      // });
      // const data = await response.json();
      // setGeneratedImageUrl(data.imageUrl);
    } catch (error) {
      console.error("Image generation error:", error)
      alert("Error generating image. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleNextStep = async () => {
    if (currentStep === CustomizeStep.Summary) {
      await generateFinalPrompt()
      setIsDialogOpen(false)
      return
    }

    if (currentStep === CustomizeStep.ProductType && !productType) return
    if (currentStep === CustomizeStep.Keywords && !keywords.some((k) => k.trim() !== "")) return
    if (currentStep === CustomizeStep.Color && !color) return

    setCurrentStep(currentStep + 1)
  }

  const handlePreviousStep = () => {
    if (currentStep === CustomizeStep.ProductType) return
    setCurrentStep(currentStep - 1)
  }

  const renderStepTitle = () => {
    switch (currentStep) {
      case CustomizeStep.ProductType:
        return "Select Product Type"
      case CustomizeStep.Keywords:
        return "Enter Keywords"
      case CustomizeStep.Color:
        return "Select Color"
      case CustomizeStep.Summary:
        return "Review Selections"
    }
  }

  const renderStepDescription = () => {
    switch (currentStep) {
      case CustomizeStep.ProductType:
        return "Choose the product you want to customize"
      case CustomizeStep.Keywords:
        return "Add up to 5 design elements (e.g., patterns, themes)"
      case CustomizeStep.Color:
        return `Choose base color for your ${productType}`
      case CustomizeStep.Summary:
        return "Confirm your customization choices"
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case CustomizeStep.ProductType:
        return (
          <>
            <DialogHeader>
              <DialogTitle>{renderStepTitle()}</DialogTitle>
              <DialogDescription>{renderStepDescription()}</DialogDescription>
            </DialogHeader>
            <div className="py-6">
              <Select value={productType} onValueChange={setProductType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product type" />
                </SelectTrigger>
                <SelectContent>
                  {productTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )

      case CustomizeStep.Keywords:
        return (
          <>
            <DialogHeader>
              <DialogTitle>{renderStepTitle()}</DialogTitle>
              <DialogDescription>{renderStepDescription()}</DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-4">
              {keywords.map((keyword, index) => (
                <div key={index} className="space-y-2">
                  <Label htmlFor={`keyword-${index}`}>Element {index + 1}</Label>
                  <Input
                    id={`keyword-${index}`}
                    value={keyword}
                    onChange={(e) => handleKeywordChange(index, e.target.value)}
                    placeholder={`Design element ${index + 1}`}
                  />
                </div>
              ))}
            </div>
          </>
        )

      case CustomizeStep.Color:
        return (
          <>
            <DialogHeader>
              <DialogTitle>{renderStepTitle()}</DialogTitle>
              <DialogDescription>{renderStepDescription()}</DialogDescription>
            </DialogHeader>
            <div className="py-6">
              <Select value={color} onValueChange={setColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select base color" />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((colorOption) => (
                    <SelectItem key={colorOption.value} value={colorOption.value}>
                      {colorOption.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )

      case CustomizeStep.Summary:
        return (
          <>
            <DialogHeader>
              <DialogTitle>{renderStepTitle()}</DialogTitle>
              <DialogDescription>{renderStepDescription()}</DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-4">
              <div className="space-y-2">
                <Label>Product Type</Label>
                <div className="p-2 border rounded-md bg-muted/50">
                  {productTypes.find((p) => p.value === productType)?.label || productType}
                </div>
              </div>

              <div className="space-y-2 flex items-center justify-between">
                <div>
                  <Label>Design Elements</Label>
                  <div className="p-2 border rounded-md bg-muted/50">
                    {keywords.filter((k) => k.trim() !== "").join(", ") || "No elements provided"}
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => setCurrentStep(CustomizeStep.Keywords)}>
                  Edit
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Base Color</Label>
                <div className="p-2 border rounded-md bg-muted/50">
                  {colorOptions.find((c) => c.value === color)?.label || color}
                </div>
              </div>
            </div>
          </>
        )
    }
  }

  // Add a function to jump to a specific step and open the dialog
  const openDialogAtStep = (step: CustomizeStep) => {
    setCurrentStep(step)
    setIsDialogOpen(true)
  }

  return (
    <div className="container py-8 px-4 md:py-12 md:px-6 mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Custom Product Designer</h1>
          <p className="text-muted-foreground">
            Create your perfect wearable. Our AI will help bring your vision to life.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Design Specification</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Product Type</Label>
                <div className="p-2 border rounded-md">
                  {productType ? productTypes.find((p) => p.value === productType)?.label : "Not selected"}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Design Elements</Label>
                <div className="p-2 border rounded-md">
                  {keywords.filter((k) => k.trim() !== "").length > 0
                    ? keywords.filter((k) => k.trim() !== "").join(", ")
                    : "No elements provided"}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Base Color</Label>
                <div className="p-2 border rounded-md">
                  {color ? colorOptions.find((c) => c.value === color)?.label : "Not selected"}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t">
              <Label htmlFor="final-prompt">AI-Generated Design Description</Label>
              <Textarea
                id="final-prompt"
                value={finalPrompt}
                onChange={(e) => setFinalPrompt(e.target.value)}
                className="min-h-[150px]"
                placeholder={isGenerating ? "Generating design description..." : "Complete customization to generate"}
              />
            </div>

            {finalPrompt && (
              <div className="space-y-4 pt-4">
                <Button
                  onClick={generateImage}
                  className="w-full"
                  variant="secondary"
                  disabled={isGenerating || !finalPrompt}
                >
                  {isGenerating ? "Generating Image..." : "Generate Image Preview"}
                </Button>

                {generatedImageUrl && (
                  <div className="space-y-2">
                    <Label>Generated Design Preview</Label>
                    <div className="border rounded-md p-2 flex justify-center">
                      <img
                        src={generatedImageUrl || "/placeholder.svg"}
                        alt="Generated design"
                        className="max-h-[300px] object-contain"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                      This is a preview of your design. The final product may vary slightly.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Button
                onClick={() => openDialogAtStep(CustomizeStep.Keywords)}
                className="w-full"
                disabled={isGenerating}
              >
                {isGenerating ? "Generating..." : finalPrompt ? "Modify Design" : "Start Designing"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) router.push("/")
        }}
      >
        <DialogContent className="sm:max-w-md">
          {renderStepContent()}
          <DialogFooter className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePreviousStep}
              disabled={currentStep === CustomizeStep.ProductType || isGenerating}
            >
              Back
            </Button>
            <Button onClick={handleNextStep} disabled={isGenerating}>
              {isGenerating ? "Generating..." : currentStep === CustomizeStep.Summary ? "Generate Design" : "Next"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
