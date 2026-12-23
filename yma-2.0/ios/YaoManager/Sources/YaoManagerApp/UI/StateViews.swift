import SwiftUI

public enum YaoTheme {
    public static let brandPrimary = Color(red: 0.14, green: 0.45, blue: 0.36)
    public static let warning = Color.orange
    public static let danger = Color.red
    public static let success = Color.green
}

public struct StateContainerView<Value: Equatable, Content: View>: View {
    let state: LoadState<Value>
    let retryAction: () -> Void
    let content: (Value) -> Content

    public init(
        state: LoadState<Value>,
        retryAction: @escaping () -> Void,
        @ViewBuilder content: @escaping (Value) -> Content
    ) {
        self.state = state
        self.retryAction = retryAction
        self.content = content
    }

    public var body: some View {
        switch state {
        case .idle, .loading:
            VStack(spacing: 12) {
                ProgressView()
                Text("正在加载...")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .accessibilityElement(children: .combine)

        case .empty(let message):
            VStack(spacing: 12) {
                Image(systemName: "tray")
                    .font(.largeTitle)
                    .foregroundColor(.secondary)
                Text(message)
                    .font(.body)
                    .foregroundColor(.secondary)
                    .multilineTextAlignment(.center)
                Button("重新加载", action: retryAction)
                    .buttonStyle(.bordered)
            }
            .padding()
            .frame(maxWidth: .infinity, maxHeight: .infinity)

        case .failed(let message):
            VStack(spacing: 12) {
                Image(systemName: "wifi.exclamationmark")
                    .font(.largeTitle)
                    .foregroundColor(YaoTheme.danger)
                Text(message)
                    .font(.body)
                    .multilineTextAlignment(.center)
                Button("重试", action: retryAction)
                    .buttonStyle(.borderedProminent)
                    .tint(YaoTheme.brandPrimary)
            }
            .padding()
            .frame(maxWidth: .infinity, maxHeight: .infinity)

        case .loaded(let value):
            content(value)
        }
    }
}
