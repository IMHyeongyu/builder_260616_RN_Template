require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "matrix-rn-plugin"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = "https://www.inswave.com"
  s.license      = package["license"]
  s.authors      = "Inswave Systems"
  s.source       = { :git => "", :tag => s.version.to_s }

  s.platforms    = { :ios => "15.0" }
  s.swift_version = "5.0"

  s.source_files = "ios/MatrixRNPlugin/**/*.{h,m,mm,swift}"

  # XCFramework 내부 slice framework 는 제외하고 base/, plugins/<id>/, shared/ 의 top-level artifact 만 흡수한다.
  s.vendored_frameworks = "ios/Libs/base/*.{framework,xcframework}", "ios/Libs/plugins/*/*.{framework,xcframework}", "ios/Libs/shared/*.{framework,xcframework}"

  install_modules_dependencies(s)
end
