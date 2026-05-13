import CommandTerminal from '../components/Terminal/CommandTerminal'
import GlowText from '../components/HUD/GlowText'

export default function CommandsPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-3">
        <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">
          COMMAND TERMINAL
        </GlowText>
        <div className="text-xs text-blue-400/30 mt-0.5">Execute system commands and automations</div>
      </div>
      <div className="flex-1 min-h-0">
        <CommandTerminal />
      </div>
    </div>
  )
}
