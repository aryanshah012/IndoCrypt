import { TokenWithbalance } from "../api/hooks/useTokens";

export function TokenList({ tokens }: { tokens: TokenWithbalance[] }) {
    return (
        <div>
            {tokens.map(token => (
                <div key={token.name} className="flex justify-between">
                    <div className="flex">
                        <img
                            src={token.image}
                            alt={token.name}
                            className="h-10 w-10 rounded-full mr-2"
                        />
                        <div>
                            <div className="font-bold">{token.name}</div>
                            <div className="text-sm text-slate-600">
                                1 {token.name} = ~${token.price}
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="font-bold">{token.usdBalance}</div>
                        <div className="text-sm text-slate-600">{token.balance}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}