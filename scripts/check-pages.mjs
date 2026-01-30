#!/usr/bin/env node

/**
 * 分包护栏检查脚本（最终封顶版）
 * Rule A: 仓库根目录禁止出现任何 pages.json* 文件（允许 _backup/ 目录内存在）
 * Rule B: src/pages.json 的 pages 数组只允许 4 个 tabbar 页面，且禁止出现 "pages-sub/" 开头的路径
 * Rule C: src/pages.json 的 subPackages 必须正确配置，pages 必须使用相对 root 的路径
 */

import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// 允许的 4 个 tabbar 页面路径
const ALLOWED_TABBAR_PAGES = [
    'pages/home/index',
    'pages/category/index',
    'pages/message/index',
    'pages/mine/index'
];

// 匹配 pages.json 及其变体的正则（不区分大小写）
const PAGES_JSON_PATTERN = /^pages\.json(\..+)?$/i;

// 检查环境变量 ALLOW_PAGES_JSON_ROOT
const ALLOW_PAGES_JSON_ROOT = process.env.ALLOW_PAGES_JSON_ROOT === '1';

/**
 * Rule A: 检查根目录是否存在任何 pages.json* 文件
 */
function checkRootPagesJson() {
    try {
        const rootFiles = readdirSync(projectRoot, { withFileTypes: true });
        const matchedFiles = [];

        for (const dirent of rootFiles) {
            // 只检查文件，不检查目录
            if (!dirent.isFile()) {
                continue;
            }

            const fileName = dirent.name;

            // 匹配 pages.json 及其变体（pages.json.bak, pages.json.old 等）
            if (PAGES_JSON_PATTERN.test(fileName)) {
                matchedFiles.push(fileName);
            }
        }

        if (matchedFiles.length > 0) {
            if (ALLOW_PAGES_JSON_ROOT) {
                // 环境变量允许时，只警告不退出
                console.warn('⚠️  Rule A 警告: 根目录存在 pages.json* 文件');
                console.warn('');
                console.warn('   期望: 根目录不应存在任何 pages.json* 文件');
                console.warn(`   实际: 发现 ${matchedFiles.length} 个文件`);
                console.warn('');
                console.warn('   违规文件列表:');
                matchedFiles.forEach(file => {
                    console.warn(`     - ${file}`);
                });
                console.warn('');
                console.warn('   建议修复动作:');
                console.warn('     1. 删除根目录的 pages.json* 文件（如果不再需要）');
                console.warn('     2. 或将其移动到 _backup/ 目录（_backup/ 内的文件不受检查）');
                console.warn('     3. 只保留 src/pages.json 作为唯一配置源');
                console.warn('');
                console.warn('   注意: 当前设置了 ALLOW_PAGES_JSON_ROOT=1，仅警告不退出');
                return; // 不退出，继续执行
            } else {
                // 默认严格模式，退出
                console.error('❌ Rule A 违反: 根目录存在 pages.json* 文件');
                console.error('');
                console.error('   期望: 根目录不应存在任何 pages.json* 文件');
                console.error(`   实际: 发现 ${matchedFiles.length} 个违规文件`);
                console.error('');
                console.error('   违规文件列表:');
                matchedFiles.forEach(file => {
                    console.error(`     - ${file}`);
                });
                console.error('');
                console.error('   建议修复动作:');
                console.error('     1. 删除根目录的 pages.json* 文件（如果不再需要）');
                console.error('     2. 或将其移动到 _backup/ 目录（_backup/ 内的文件不受检查）');
                console.error('     3. 只保留 src/pages.json 作为唯一配置源');
                process.exit(1);
            }
        }
    } catch (error) {
        console.error('❌ Rule A 检查失败: 无法读取根目录');
        console.error(`   ${error.message}`);
        process.exit(1);
    }
}

/**
 * Rule B: 检查 src/pages.json 的 pages 数组
 */
function checkSrcPagesJson(pagesConfig) {
    if (!Array.isArray(pagesConfig.pages)) {
        console.error('❌ Rule B 违反: pages 字段类型错误');
        console.error('');
        console.error('   期望: pages 字段是数组类型');
        console.error(`   实际: pages 字段是 ${typeof pagesConfig.pages} 类型`);
        console.error('');
        console.error('   建议修复动作: 将 src/pages.json 中的 pages 字段改为数组格式');
        process.exit(1);
    }

    // 提取所有页面的 path，并做健壮性处理
    const pagePaths = [];
    for (let i = 0; i < pagesConfig.pages.length; i++) {
        const page = pagesConfig.pages[i];

        if (typeof page === 'string') {
            pagePaths.push(page);
        } else if (typeof page === 'object' && page !== null) {
            if (!page.path) {
                console.error('❌ Rule B 违反: pages 数组中存在缺少 path 字段的对象');
                console.error('');
                console.error('   期望: pages 数组中的对象必须包含 path 字段');
                console.error(`   实际: 第 ${i + 1} 个条目是对象但缺少 path 字段`);
                console.error('');
                console.error('   当前条目:');
                console.error(`     ${JSON.stringify(page, null, 2)}`);
                console.error('');
                console.error('   建议修复动作: 为对象添加 path 字段，或使用字符串格式');
                process.exit(1);
            }
            pagePaths.push(page.path);
        } else {
            console.error('❌ Rule B 违反: pages 数组中存在无效类型的条目');
            console.error('');
            console.error('   期望: pages 数组中的条目必须是字符串或包含 path 字段的对象');
            console.error(`   实际: 第 ${i + 1} 个条目的类型是 ${typeof page}`);
            console.error('');
            console.error('   建议修复动作: 修正 pages 数组中的条目格式');
            process.exit(1);
        }
    }

    // 优先级 1: 先检查是否存在 "pages-sub/" 开头的路径（使用 startsWith）
    const pagesSubPages = pagePaths.filter(path => path && path.startsWith('pages-sub/'));

    if (pagesSubPages.length > 0) {
        console.error('❌ Rule B 违反: pages 数组包含 "pages-sub/" 开头的路径');
        console.error('');
        console.error('   期望: pages 数组中不应包含任何以 "pages-sub/" 开头的路径');
        console.error(`   实际: 发现 ${pagesSubPages.length} 个违规条目`);
        console.error('');
        console.error('   违规条目列表:');
        pagesSubPages.forEach((page, index) => {
            console.error(`     ${index + 1}. ${page}`);
        });
        console.error('');
        console.error('   建议修复动作:');
        console.error('     1. 从 pages 数组中删除所有 "pages-sub/" 开头的条目');
        console.error('     2. 将这些页面配置到 subPackages 数组中（使用相对路径）');
        console.error('     3. 确保 pages 数组只包含 4 个 tabbar 页面');
        process.exit(1);
    }

    // 优先级 2: 检查 pages 数组长度
    if (pagePaths.length !== 4) {
        console.error('❌ Rule B 违反: pages 数组长度不正确');
        console.error('');
        console.error('   期望: pages 数组恰好包含 4 个页面');
        console.error(`   实际: pages 数组包含 ${pagePaths.length} 个页面`);
        console.error('');
        console.error('   当前页面列表:');
        pagePaths.forEach((path, index) => {
            console.error(`     ${index + 1}. ${path}`);
        });
        console.error('');
        console.error('   建议修复动作:');
        console.error('     1. 确保 pages 数组只包含以下 4 个 tabbar 页面:');
        ALLOWED_TABBAR_PAGES.forEach(page => {
            console.error(`        - ${page}`);
        });
        console.error('     2. 删除任何额外的页面条目');
        console.error('     3. 将非 tabbar 页面移动到 subPackages 中');
        process.exit(1);
    }

    // 优先级 3: 检查是否包含所有必需的 tabbar 页面
    const missingPages = ALLOWED_TABBAR_PAGES.filter(
        allowed => !pagePaths.includes(allowed)
    );

    if (missingPages.length > 0) {
        console.error('❌ Rule B 违反: pages 数组缺少必需的 tabbar 页面');
        console.error('');
        console.error('   期望: pages 数组必须包含以下 4 个 tabbar 页面:');
        ALLOWED_TABBAR_PAGES.forEach(page => {
            console.error(`     - ${page}`);
        });
        console.error('');
        console.error('   实际: 缺少以下页面:');
        missingPages.forEach(page => {
            console.error(`     - ${page}`);
        });
        console.error('');
        console.error('   当前页面列表:');
        pagePaths.forEach((path, index) => {
            console.error(`     ${index + 1}. ${path}`);
        });
        console.error('');
        console.error('   建议修复动作: 在 pages 数组中添加缺少的 tabbar 页面');
        process.exit(1);
    }

    // 优先级 4: 检查是否有不允许的页面（不在允许列表中的）
    const extraPages = pagePaths.filter(
        path => !ALLOWED_TABBAR_PAGES.includes(path)
    );

    if (extraPages.length > 0) {
        console.error('❌ Rule B 违反: pages 数组包含不允许的页面');
        console.error('');
        console.error('   期望: pages 数组只包含以下 4 个 tabbar 页面:');
        ALLOWED_TABBAR_PAGES.forEach(page => {
            console.error(`     - ${page}`);
        });
        console.error('');
        console.error('   实际: 包含以下不允许的页面:');
        extraPages.forEach(page => {
            console.error(`     - ${page}`);
        });
        console.error('');
        console.error('   当前页面列表:');
        pagePaths.forEach((path, index) => {
            console.error(`     ${index + 1}. ${path}`);
        });
        console.error('');
        console.error('   建议修复动作:');
        console.error('     1. 从 pages 数组中删除不允许的页面');
        console.error('     2. 如果这些页面需要保留，请将其移动到 subPackages 中');
        process.exit(1);
    }
}

/**
 * Rule C: 检查 src/pages.json 的 subPackages 配置
 */
function checkSubPackages(pagesConfig) {
    // subPackages 必须存在且为数组
    if (!pagesConfig.subPackages) {
        console.error('❌ Rule C 违反: subPackages 字段不存在');
        console.error('');
        console.error('   期望: src/pages.json 必须包含 subPackages 字段（数组类型）');
        console.error('   实际: subPackages 字段不存在');
        console.error('');
        console.error('   建议修复动作: 在 src/pages.json 中添加 subPackages 字段（空数组 [] 也可）');
        process.exit(1);
    }

    if (!Array.isArray(pagesConfig.subPackages)) {
        console.error('❌ Rule C 违反: subPackages 字段类型错误');
        console.error('');
        console.error('   期望: subPackages 字段是数组类型');
        console.error(`   实际: subPackages 字段是 ${typeof pagesConfig.subPackages} 类型`);
        console.error('');
        console.error('   建议修复动作: 将 subPackages 字段改为数组格式');
        process.exit(1);
    }

    // 遍历每个 subPackage
    const violations = [];

    for (let i = 0; i < pagesConfig.subPackages.length; i++) {
        const subPackage = pagesConfig.subPackages[i];

        // 检查 root 字段
        if (!subPackage.root || typeof subPackage.root !== 'string') {
            violations.push({
                index: i + 1,
                root: subPackage.root || '(缺失)',
                issue: '缺少 root 字段或 root 不是字符串',
                invalidPages: []
            });
            continue;
        }

        // 检查 pages 字段
        if (!Array.isArray(subPackage.pages)) {
            violations.push({
                index: i + 1,
                root: subPackage.root,
                issue: 'pages 字段不是数组',
                invalidPages: []
            });
            continue;
        }

        // 检查 pages 数组中的每个条目
        const invalidPages = [];
        for (let j = 0; j < subPackage.pages.length; j++) {
            const page = subPackage.pages[j];
            let pagePath;

            // 支持两种格式：字符串或对象 { path: "..." }
            if (typeof page === 'string') {
                pagePath = page;
            } else if (typeof page === 'object' && page !== null && page.path) {
                pagePath = page.path;
            } else {
                invalidPages.push({
                    index: j + 1,
                    value: page,
                    reason: `类型错误: 期望字符串或包含 path 字段的对象，实际是 ${typeof page}`
                });
                continue;
            }

            // 检查 path 是否为空
            if (!pagePath || typeof pagePath !== 'string') {
                invalidPages.push({
                    index: j + 1,
                    value: page,
                    reason: 'path 字段缺失或不是字符串'
                });
                continue;
            }

            // 严禁以 "pages-sub/" 开头
            if (pagePath.startsWith('pages-sub/')) {
                invalidPages.push({
                    index: j + 1,
                    value: pagePath,
                    reason: '不能以 "pages-sub/" 开头（应使用相对 root 的路径）'
                });
                continue;
            }

            // 严禁以 `${root}/` 开头
            if (pagePath.startsWith(`${subPackage.root}/`)) {
                invalidPages.push({
                    index: j + 1,
                    value: pagePath,
                    reason: `不能以 root "${subPackage.root}/" 开头（应使用相对 root 的路径）`
                });
                continue;
            }

            // 严禁包含 ".vue" 后缀
            if (pagePath.includes('.vue')) {
                invalidPages.push({
                    index: j + 1,
                    value: pagePath,
                    reason: '不能包含 ".vue" 后缀'
                });
                continue;
            }
        }

        if (invalidPages.length > 0) {
            violations.push({
                index: i + 1,
                root: subPackage.root,
                issue: 'pages 数组包含违规条目',
                invalidPages: invalidPages
            });
        }
    }

    // 如果有违规，输出错误信息
    if (violations.length > 0) {
        console.error('❌ Rule C 违反: subPackages 配置错误');
        console.error('');
        console.error('   期望: subPackages 中每个 subPackage 的 pages 必须使用相对 root 的路径');
        console.error('   实际: 发现以下违规配置');
        console.error('');

        violations.forEach((violation, idx) => {
            console.error(`   分包 #${violation.index} (root: "${violation.root}"):`);

            if (violation.issue !== 'pages 数组包含违规条目') {
                console.error(`     问题: ${violation.issue}`);
            } else {
                console.error(`     违规 pages 条目:`);
                violation.invalidPages.forEach(invalid => {
                    console.error(`       第 ${invalid.index} 项: "${invalid.value}"`);
                    console.error(`         原因: ${invalid.reason}`);
                });
            }

            if (idx < violations.length - 1) {
                console.error('');
            }
        });

        console.error('');
        console.error('   建议修复动作:');
        console.error('     1. pages 数组中的路径必须是相对 root 的相对路径');
        console.error('     2. 例如: root="pages-sub/user" 时，pages 应写 "auth/index" 而不是 "pages-sub/user/auth/index"');
        console.error('     3. 不要包含 ".vue" 后缀');
        console.error('     4. 不要以 "pages-sub/" 开头');
        process.exit(1);
    }
}

// 执行检查
try {
    // Rule A
    checkRootPagesJson();

    // 读取 src/pages.json
    const srcPagesJsonPath = join(projectRoot, 'src', 'pages.json');

    if (!existsSync(srcPagesJsonPath)) {
        console.error('❌ 检查失败: src/pages.json 不存在');
        console.error('');
        console.error('   期望: src/pages.json 文件存在');
        console.error('   实际: 文件不存在');
        console.error('');
        console.error('   建议修复动作: 确保 src/pages.json 文件存在');
        process.exit(1);
    }

    let pagesConfig;
    try {
        const content = readFileSync(srcPagesJsonPath, 'utf-8');
        pagesConfig = JSON.parse(content);
    } catch (error) {
        console.error('❌ 检查失败: 无法解析 src/pages.json');
        console.error('');
        console.error('   期望: 有效的 JSON 格式');
        console.error(`   实际: ${error.message}`);
        console.error('');
        console.error('   建议修复动作: 检查并修复 src/pages.json 的 JSON 语法错误');
        process.exit(1);
    }

    // Rule B
    checkSrcPagesJson(pagesConfig);

    // Rule C
    checkSubPackages(pagesConfig);

    console.log('✅ check:pages OK');
} catch (error) {
    console.error('❌ 检查过程中发生未预期的错误:');
    console.error(`   ${error.message}`);
    if (error.stack) {
        console.error('');
        console.error('   错误堆栈:');
        console.error(`   ${error.stack}`);
    }
    process.exit(1);
}
