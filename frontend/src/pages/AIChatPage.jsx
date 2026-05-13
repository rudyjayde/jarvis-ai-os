import ChatInterface from '../components/AI/ChatInterface'
import CornerBrackets from '../components/HUD/CornerBrackets'
import GlowText from '../components/HUD/GlowText'

export default function AIChatPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-3">
        <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">
          AI ASSISTANT
        </GlowText>
        <div className="text-xs text-blue-400/30 mt-0.5">Multi-model conversational AI</div>
      </div>

      <div className="flex-1 panel relative min-h-0">
        <CornerBrackets />
        <ChatInterface />
      </div>
    </div>
  )
}
