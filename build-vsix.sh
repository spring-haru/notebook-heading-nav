#!/bin/zsh
# Node.js なしで .vsix を生成するスクリプト
set -e
SRC="${0:a:h}"
VER=$(python3 -c "import json;print(json.load(open('$SRC/package.json'))['version'])")
BUILD="$SRC/.build"

rm -rf "$BUILD"
mkdir -p "$BUILD/extension"
cp "$SRC/package.json" "$SRC/extension.js" "$SRC/README.md" "$BUILD/extension/"

cat > "$BUILD/[Content_Types].xml" <<'CTEOF'
<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="json" ContentType="application/json"/>
  <Default Extension="js" ContentType="application/javascript"/>
  <Default Extension="md" ContentType="text/markdown"/>
  <Default Extension="xml" ContentType="text/xml"/>
  <Default Extension="vsixmanifest" ContentType="text/xml"/>
</Types>
CTEOF

cat > "$BUILD/extension.vsixmanifest" <<VMEOF
<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="notebook-heading-nav" Version="$VER" Publisher="local"/>
    <DisplayName>Notebook Heading Navigation</DisplayName>
    <Description xml:space="preserve">Jupyter-style arrow-key heading navigation and folding for VS Code notebooks.</Description>
    <Tags>notebook,jupyter</Tags>
    <Categories>Other</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.80.0"/>
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value=""/>
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value=""/>
      <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui,workspace"/>
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true"/>
  </Assets>
</PackageManifest>
VMEOF

cd "$BUILD"
OUT="$SRC/notebook-heading-nav-$VER.vsix"
rm -f "$OUT"
zip -r -X "$OUT" '[Content_Types].xml' extension.vsixmanifest extension -x '*.DS_Store' > /dev/null
rm -rf "$BUILD"
echo "built: $OUT"
