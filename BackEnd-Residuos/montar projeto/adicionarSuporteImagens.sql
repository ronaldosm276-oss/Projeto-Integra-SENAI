
USE `gestao_residuos_modelo`;

-- =====================================================
-- Tabela de imagens
-- Permite associar fotografias a resíduos e/ou lotes.
-- =====================================================

CREATE TABLE IF NOT EXISTS `imagens` (
    `id_imagem` INT NOT NULL AUTO_INCREMENT,

    `id_residuo` INT NULL,
    `id_lote` INT NULL,

    -- Caminho relativo dentro da aplicação
    `caminho_relativo` VARCHAR(500) NOT NULL,

    -- Informações do arquivo
    `nome_original` VARCHAR(255) NULL,
    `tipo_conteudo` VARCHAR(100) NOT NULL,
    `tamanho_bytes` BIGINT UNSIGNED NOT NULL,

    -- Ordenação das fotografias
    `ordem` INT NOT NULL DEFAULT 0,

    `data_upload` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id_imagem`),

    INDEX `idx_imagens_residuo` (`id_residuo`),
    INDEX `idx_imagens_lote` (`id_lote`),

    -- A imagem deve estar associada a pelo menos uma entidade.
    -- É permitido preencher os dois campos simultaneamente.
    CONSTRAINT `chk_imagens_vinculo`
        CHECK (`id_residuo` IS NOT NULL OR `id_lote` IS NOT NULL),

    CONSTRAINT `fk_imagens_residuos`
        FOREIGN KEY (`id_residuo`)
        REFERENCES `residuos` (`id_residuo`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,

    CONSTRAINT `fk_imagens_lotes`
        FOREIGN KEY (`id_lote`)
        REFERENCES `lotes_residuos` (`id_lote`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;
