/** @type {import('./_venera_.js')} */

class ManhuaBase extends ComicSource {
    name = "ManhuaBase"
    key = "manhuabase"
    version = "1.0.0"
    minAppVersion = "1.6.0"
    url = "https://cdn.jsdelivr.net/gh/venera-app/venera-configs@main/manhuabase.js"

    baseUrl = "https://manhuabase.com"
    ua = "LM-VEN-MB/1.0"

    get headers() {
        return {
            "User-Agent": this.ua,
            "Referer": `${this.baseUrl}/`,
        }
    }

    async fetchHtml(url) {
        let res = await Network.get(url, this.headers)
        if (res.status !== 200) {
            throw `Invalid status code: ${res.status}`
        }
        return res.body
    }

    parseId(href) {
        if (!href) return ""
        return href.replace(/^https?:\/\/[^/]+/, "").replace(/^\/+/, "").split(/[?#]/)[0]
    }

    parseComicList(doc) {
        let seen = new Set()
        let comics = []
        for (let el of doc.querySelectorAll("a.card")) {
            let href = el.attributes["href"] || ""
            let id = this.parseId(href)
            if (!id || seen.has(id)) continue
            seen.add(id)
            let img = el.querySelector("img")
            let h3 = el.querySelector("h3")
            let pg = el.querySelector(".pg")
            let cover = img ? (img.attributes["src"] || img.attributes["data-src"] || "") : ""
            let title = (h3 ? h3.text : (img ? img.attributes["alt"] || "" : "")).trim()
            if (!title) continue
            let tags = []
            if (pg && pg.text.trim()) {
                tags.push(pg.text.trim())
            }
            comics.push(new Comic({
                id: id,
                title: title,
                cover: cover,
                tags: tags,
            }))
        }
        return comics
    }

    parseMaxPage(doc, fallback) {
        let maxPage = fallback
        for (let a of doc.querySelectorAll(".ag-pagination a.ag-page")) {
            let m = (a.attributes["href"] || "").match(/\/page\/(\d+)/)
            if (m) {
                let n = parseInt(m[1], 10)
                if (n > maxPage) maxPage = n
            }
        }
        return maxPage
    }

    explore = [
        {
            title: "ManhuaBase",
            type: "multiPartPage",
            load: async (page) => {
                let html = await this.fetchHtml(`${this.baseUrl}/`)
                let doc = new HtmlDocument(html)
                let comics = this.parseComicList(doc)
                doc.dispose()
                return [
                    {
                        title: "最新更新",
                        comics: comics.slice(0, 24),
                        viewMore: {
                            page: "category",
                            attributes: {
                                category: "同人志",
                                param: "doujinshi",
                            },
                        },
                    },
                ]
            },
        },
        {
            title: "同人志",
            type: "multiPageComicList",
            load: async (page) => {
                let p = page || 1
                let url = p <= 1 ? `${this.baseUrl}/categories/doujinshi` : `${this.baseUrl}/categories/doujinshi/page/${p}`
                let html = await this.fetchHtml(url)
                let doc = new HtmlDocument(html)
                let comics = this.parseComicList(doc)
                let maxPage = this.parseMaxPage(doc, p)
                doc.dispose()
                return { comics: comics, maxPage: maxPage }
            },
        },
    ]

    category = {
        title: "ManhuaBase",
        parts: [
            {
                name: "分类",
                type: "fixed",
                categories: [
                    { label: "同人志", target: { page: "category", attributes: { category: "同人志", param: "doujinshi" } } },
                    { label: "漫画", target: { page: "category", attributes: { category: "漫画", param: "manga" } } },
                    { label: "画集 CG", target: { page: "category", attributes: { category: "画集 CG", param: "artist-cg" } } },
                    { label: "游戏 CG", target: { page: "category", attributes: { category: "游戏 CG", param: "game-cg" } } },
                    { label: "杂项", target: { page: "category", attributes: { category: "杂项", param: "misc" } } },
                    { label: "欧美", target: { page: "category", attributes: { category: "欧美", param: "western" } } },
                ],
            },
        ],
        enableRankingPage: false,
    }

    categoryComics = {
        load: async (category, param, options, page) => {
            let p = page || 1
            let path = param && param.includes("/") ? `/${param}` : `/categories/${param || "doujinshi"}`
            let url = p <= 1 ? `${this.baseUrl}${path}` : `${this.baseUrl}${path}/page/${p}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            let comics = this.parseComicList(doc)
            let maxPage = this.parseMaxPage(doc, p)
            doc.dispose()
            return { comics: comics, maxPage: maxPage }
        },
        optionList: [],
    }

    search = {
        load: async (keyword, options, page) => {
            let p = page || 1
            let q = encodeURIComponent(keyword.trim())
            let url = p <= 1
                ? `${this.baseUrl}/search?query=${q}`
                : `${this.baseUrl}/search/page/${p}?query=${q}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            let comics = this.parseComicList(doc)
            let maxPage = this.parseMaxPage(doc, p)
            doc.dispose()
            return { comics: comics, maxPage: maxPage }
        },
        optionList: [],
        enableTagsSuggestions: false,
    }

    comic = {
        loadInfo: async (id) => {
            let cleanId = this.parseId(id)
            let url = `${this.baseUrl}/${cleanId}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            let h1 = doc.querySelector("h1")
            let title = h1 ? h1.text.trim() : cleanId
            let coverEl = doc.querySelector(".rd-img") || doc.querySelector("img[src*='/upload-img/']")
            let cover = coverEl ? (coverEl.attributes["src"] || "") : ""
            let tags = {}
            let pushTag = (ns, name) => {
                let v = (name || "").trim()
                if (!v) return
                if (!tags[ns]) tags[ns] = []
                if (!tags[ns].includes(v)) tags[ns].push(v)
            }
            for (let a of doc.querySelectorAll(".meta a")) {
                let href = a.attributes["href"] || ""
                let label = a.text.trim()
                if (href.includes("/categories/")) pushTag("分类", label)
                else if (href.includes("/artists/")) pushTag("作者", label)
                else if (href.includes("/circles/")) pushTag("社团", label)
                else if (href.includes("/parody/")) pushTag("作品", label)
                else if (href.includes("/characters/")) pushTag("角色", label)
                else if (href.includes("/tags/")) pushTag("标签", label)
            }
            let pagesCount = doc.querySelectorAll("i[data-full]").length
            let chapters = new Map()
            chapters.set("default", new Map([[cleanId, pagesCount > 0 ? `全一话 (${pagesCount}P)` : "全一话"]]))
            let ratingEl = doc.querySelector(".meta .badge")
            let desc = ratingEl ? ratingEl.text.trim() : ""
            doc.dispose()
            return new ComicDetails({
                title: title,
                cover: cover,
                description: desc,
                tags: tags,
                chapters: chapters,
                url: url,
            })
        },
        loadEp: async (comicId, epId) => {
            let cleanId = this.parseId(epId || comicId)
            let html = await this.fetchHtml(`${this.baseUrl}/${cleanId}`)
            let doc = new HtmlDocument(html)
            let images = []
            for (let el of doc.querySelectorAll("i[data-full]")) {
                let u = el.attributes["data-full"]
                if (u) images.push(u)
            }
            doc.dispose()
            return { images: images }
        },
        onImageLoad: (url) => ({
            url: url,
            headers: this.headers,
        }),
        onThumbnailLoad: (url) => ({
            url: url,
            headers: this.headers,
        }),
        onClickTag: (namespace, tag) => {
            return {
                page: "search",
                attributes: {
                    keyword: tag,
                },
            }
        },
        link: {
            domains: ["manhuabase.com"],
            linkToId: (url) => {
                let m = url.match(/^https?:\/\/(?:www\.)?manhuabase\.com\/([^/?#]+)/i)
                if (!m) return null
                let seg = m[1]
                if (["tags", "categories", "artists", "circles", "parody", "characters", "search", "page"].includes(seg)) {
                    return null
                }
                return seg
            },
        },
        enableTagsTranslate: false,
    }
}
