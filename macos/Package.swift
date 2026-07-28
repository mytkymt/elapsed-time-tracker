// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "Elapsed",
    platforms: [.macOS(.v13)],
    targets: [
        .executableTarget(name: "Elapsed", path: "Sources/Elapsed")
    ]
)
