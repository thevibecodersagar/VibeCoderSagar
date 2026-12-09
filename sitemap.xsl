<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:html="http://www.w3.org/TR/REC-html40"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <title>XML Sitemap — VibeCoderSagar</title>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <style>
    :root{--bg:#07060b;--card:#13111a;--line:#ffffff18;--tx:#f4f2fa;--mut:#a8a2b3;--v1:#FDE047;--v2:#FACC15;--v3:#CA8A04}
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:var(--bg);color:var(--tx);font:15px/1.6 Inter,system-ui,-apple-system,sans-serif;padding:40px 20px}
    .wrap{max-width:960px;margin:0 auto}
    h1{font-size:32px;font-weight:800;background:linear-gradient(135deg,var(--v1),var(--v2),var(--v3));-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:8px}
    p{color:var(--mut);margin-bottom:24px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
    table{width:100%;border-collapse:collapse;text-align:left}
    th,td{padding:14px 18px;border-bottom:1px solid var(--line);font-size:14px}
    th{color:var(--v1);font-size:12px;text-transform:uppercase;letter-spacing:.08em;background:#ffffff06}
    tr:last-child td{border-bottom:none}
    a{color:var(--tx);text-decoration:none;font-weight:600}
    a:hover{color:var(--v1);text-decoration:underline}
    .pri{display:inline-block;padding:3px 9px;border-radius:99px;background:rgba(250,204,21,.15);color:var(--v1);font-weight:700;font-size:12px}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>VibeCoderSagar XML Sitemap</h1>
    <p>Total indexed URLs: <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></strong> &bull; <a href="/" style="color:#FDE047">Back to Home</a></p>
    <div class="card">
      <table>
        <thead>
          <tr>
            <th>URL</th>
            <th>Priority</th>
            <th>Change Frequency</th>
            <th>Last Modified</th>
          </tr>
        </thead>
        <tbody>
          <xsl:for-each select="sitemap:urlset/sitemap:url">
            <tr>
              <td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
              <td><span class="pri"><xsl:value-of select="sitemap:priority"/></span></td>
              <td style="color:#a8a2b3"><xsl:value-of select="sitemap:changefreq"/></td>
              <td style="color:#a8a2b3"><xsl:value-of select="sitemap:lastmod"/></td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>
</xsl:template>
</xsl:stylesheet>

