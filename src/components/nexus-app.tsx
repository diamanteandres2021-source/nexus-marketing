) : role === "Vista Agencia" ? (
            <section className="placeholder">
              <div className="eyebrow">
                <span></span> PANEL ADMINISTRADOR NEXUS
              </div>

              {page === "Inicio" && (
                <>
                  <h1>Gestión NEXUS — {page}</h1>
                  <p>
                    Administra clientes, portafolio, proyectos, publicaciones de aprobación, facturación y
                    citas.
                  </p>

                  <div className="case-grid" style={{ marginBottom: 28 }}>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Empresas / Clientes</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {companies.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Proyectos Activos</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {projects.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Citas Agendadas</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {appointments.length}
                      </div>
                    </div>
                  </div>

                  <div className="case-grid">
                    <div className="case-card" style={{ padding: 18 }}>
                      <form onSubmit={handleCreateCompany}>
                        <h3>Nueva empresa cliente</h3>
                        <input
                          placeholder="Nombre de la marca o empresa"
                          value={newCompanyName}
                          onChange={(e) => setNewCompanyName(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "10px 0",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <input
                          placeholder="WhatsApp cliente (ej. 3001234567 o 573001234567)"
                          value={newCompanyWhatsapp}
                          onChange={(e) => setNewCompanyWhatsapp(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "4px 0 10px",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <input
                          type="email"
                          placeholder="Correo del cliente (ej. cliente@correo.com)"
                          value={newCompanyEmail}
                          onChange={(e) => setNewCompanyEmail(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "4px 0 10px",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <button className="primary" type="submit">
                          Crear empresa <Plus size={16} />
                        </button>
                      </form>

                      <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
                        {companies.map((c) => (
                          <div
                            key={c.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "8px 10px",
                              borderRadius: 6,
                              border: "1px solid #eee",
                              gap: 8,
                            }}
                          >
                            <div style={{ fontSize: 13 }}>
                              <strong>{c.name}</strong>
                              {c.client_email && (
                                <div style={{ color: "#666", fontSize: 12 }}>{c.client_email}</div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteCompany(c.id, c.name)}
                              style={{
                                background: "#fee2e2",
                                color: "#b91c1c",
                                border: "none",
                                borderRadius: 6,
                                padding: "5px 10px",
                                fontSize: 12,
                                cursor: "pointer",
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateProject}>
                      <h3>Nuevo proyecto (4 etapas)</h3>
                      <select
                        value={newProject.company_id}
                        onChange={(e) =>
                          setNewProject({ ...newProject, company_id: e.target.value })
                        }
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "8px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      >
                        {companies.map((co) => (
                          <option key={co.id} value={co.id}>
                            {co.name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Título del proyecto"
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <input
                        type="date"
                        value={newProject.due_date}
                        onChange={(e) => setNewProject({ ...newProject, due_date: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <button className="primary" type="submit" style={{ marginTop: 8 }}>
                        Guardar proyecto <Plus size={16} />
                      </button>
                    </form>

                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreatePub}>
                      <h3>Publicación para aprobar</h3>
                      <select
                        value={newPub.company_id}
                        onChange={(e) => setNewPub({ ...newPub, company_id: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "8px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      >
                        {companies.map((co) => (
                          <option key={co.id} value={co.id}>
                            {co.name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Título de la pieza"
                        value={newPub.title}
                        onChange={(e) => setNewPub({ ...newPub, title: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <textarea
                        placeholder="Copy o descripción"
                        value={newPub.copy}
                        onChange={(e) => setNewPub({ ...newPub, copy: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <input
                        placeholder="URL de YouTube (No listado) o imagen"
                        value={newPub.media_url}
                        onChange={(e) => setNewPub({ ...newPub, media_url: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <button className="primary" type="submit" style={{ marginTop: 8 }}>
                        Publicar en parrilla <Plus size={16} />
                      </button>
                    </form>
                  </div>

                  <div className="case-card" style={{ padding: 18, marginTop: 18 }}>
                    <h3>Citas agendadas</h3>
                    {appointments.length === 0 ? (
                      <p style={{ fontSize: 12 }}>Aún no hay citas agendadas.</p>
                    ) : (
                      appointments.map((ap) => (
                        <div
                          key={ap.id}
                          style={{
                            padding: "10px 0",
                            borderBottom: "1px solid #eee",
                            fontSize: 12,
                          }}
                        >
                          <strong>{ap.name}</strong> · {ap.phone}
                          <div>{new Date(ap.scheduled_at).toLocaleString()}</div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {page === "Mis publicaciones" && (
                <div className="case-card" style={{ padding: 18 }}>
                  <h3>Publicaciones creadas</h3>
                  {publications.length === 0 ? (
                    <p>No hay publicaciones registradas.</p>
                  ) : (
                    publications.map((pub) => (
                      <div
                        key={pub.id}
                        style={{
                          padding: "10px 0",
                          borderBottom: "1px solid #eee",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div>
                          <strong>{pub.title}</strong>
                          <div style={{ fontSize: 12, opacity: 0.75 }}>Estado: {pub.status}</div>
                          {((pub as any).client_comment ||
                            (pub as any).feedback ||
                            (pub as any).notes ||
                            (pub as any).review_note) && (
                            <div
                              style={{
                                marginTop: 6,
                                padding: "6px 10px",
                                borderRadius: 6,
                                background: "#fff7ed",
                                border: "1px solid #fed7aa",
                                fontSize: 12,
                                color: "#9a3412",
                              }}
                            >
                              <strong>Comentario del cliente:</strong>{" "}
                              {(pub as any).client_comment ||
                                (pub as any).feedback ||
                                (pub as any).notes ||
                                (pub as any).review_note}
                            </div>
                          )}
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              gap: 6,
                              alignItems: "center",
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Escribe una nota para el cliente..."
                              value={adminDrafts[pub.id] ?? (pub as any).admin_comment ?? ""}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({ ...prev, [pub.id]: e.target.value }))
                              }
                              style={{
                                flex: 1,
                                minWidth: 220,
                                fontSize: 12,
                                padding: "5px 8px",
                                borderRadius: 6,
                                border: "1px solid #d1d5db",
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveAdminComment(pub.id)}
                              style={{
                                fontSize: 11,
                                padding: "5px 10px",
                                borderRadius: 6,
                                border: "1px solid #fdba74",
                                background: "#fff7ed",
                                color: "#c2410c",
                                cursor: "pointer",
                              }}
                            >
                              Guardar nota
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePub(pub.id)}
                          style={{
                            fontSize: 11,
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: "1px solid #fecaca",
                            background: "#fef2f2",
                            color: "#b91c1c",
                            cursor: "pointer",
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {page === "Mis proyectos" && (
                <div className="case-card" style={{ padding: 18 }}>
                  <h3>Proyectos y etapas</h3>
                  {projects.length === 0 ? (
                    <p>No hay proyectos registrados.</p>
                  ) : (
                    projects.map((pr) => (
                      <div
                        key={pr.id}
                        style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}
                      >
                        <strong>{pr.title}</strong>
                        <div style={{ fontSize: 12, color: "#666" }}>
                          {stages[(pr.stage || 1) - 1]}
                        </div>
                        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 6 }}>
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => setSelectedProject(pr)}
                          >
                            Abrir proyecto
                          </button>
                          {pr.stage < 4 && (
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => handleAdvanceStage(pr)}
                            >
                              Avanzar etapa <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {selectedProject && (
                    <div className="case-card" style={{ padding: 18, marginTop: 18 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <h3>{selectedProject.title}</h3>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setSelectedProject(null)}
                        >
                          Cerrar
                        </button>
                      </div>

                      <div style={{ marginTop: 12 }}>
                        <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>
                          Etapa actual:{" "}
                          <strong>{stages[(selectedProject.stage || 1) - 1]}</strong>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          {[1, 2, 3, 4].map((step) => {
                            const current = selectedProject.stage || 1;
                            const active = step <= current;
                            return (
                              <button
                                key={step}
                                type="button"
                                onClick={() => handleSetProjectStage(selectedProject, step)}
                                style={{
                                  flex: 1,
                                  height: 10,
                                  borderRadius: 999,
                                  border: "none",
                                  cursor: "pointer",
                                  background: active ? "#ff5a1f" : "#e5e7eb",
                                }}
                                title={stages[step - 1]}
                              />
                            );
                          })}
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                          {(selectedProject.stage || 1) > 1 && (
                            <button
                              type="button"
                              className="text-button"
                              onClick={() =>
                                handleSetProjectStage(
                                  selectedProject,
                                  (selectedProject.stage || 1) - 1
                                )
                              }
                            >
                              Retroceder etapa
                            </button>
                          )}
                          {(selectedProject.stage || 1) < 4 && (
                            <button
                              type="button"
                              className="primary"
                              onClick={() =>
                                handleSetProjectStage(
                                  selectedProject,
                                  (selectedProject.stage || 1) + 1
                                )
                              }
                            >
                              Avanzar etapa <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      <form
                        onSubmit={handleSaveProjectDetails}
                        style={{ marginTop: 16, display: "grid", gap: 10 }}
                      >
                        <input
                          type="text"
                          value={editProjectTitle}
                          onChange={(e) => setEditProjectTitle(e.target.value)}
                          placeholder="Título del proyecto"
                          required
                        />
                        <textarea
                          value={editProjectDescription}
                          onChange={(e) => setEditProjectDescription(e.target.value)}
                          placeholder="Descripción o resumen del proyecto"
                          rows={3}
                        />
                        <input
                          type="date"
                          value={editProjectDueDate}
                          onChange={(e) => setEditProjectDueDate(e.target.value)}
                        />
                        <input
                          type="email"
                          placeholder="Correo del cliente (ej. cliente@correo.com)"
                          value={editProjectClientEmail}
                          onChange={(e) => setEditProjectClientEmail(e.target.value)}
                        />
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <button type="submit" className="primary" disabled={isSavingProject}>
                            {isSavingProject ? "Guardando..." : "Guardar cambios"}
                          </button>
                          <button
                            type="button"
                            className="text-button"
                            style={{ color: "#dc2626" }}
                            onClick={() => handleDeleteProject(selectedProject.id)}
                          >
                            Eliminar proyecto
                          </button>
                        </div>
                      </form>

                      <div style={{ marginTop: 20, borderTop: "1px solid #eee", paddingTop: 14 }}>
                        <h4 style={{ marginBottom: 8 }}>Entregables / Checklist</h4>
                        <form
                          onSubmit={handleAddChecklistItem}
                          style={{ display: "flex", gap: 6, marginBottom: 10 }}
                        >
                          <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Nueva tarea (ej. Aprobar artes)"
                            style={{ flex: 1 }}
                          />
                          <button type="submit" className="text-button">
                            Agregar
                          </button>
                        </form>
                        {(selectedProject.checklist || []).length === 0 ? (
                          <p style={{ fontSize: 12, color: "#666" }}>
                            Aún no hay entregables agregados.
                          </p>
                        ) : (
                          <div style={{ display: "grid", gap: 6 }}>
                            {(selectedProject.checklist || []).map((task: any) => (
                              <label
                                key={task.id}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 8,
                                  fontSize: 13,
                                  cursor: "pointer",
                                  textDecoration: task.done ? "line-through" : "none",
                                  color: task.done ? "#888" : "inherit",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={!!task.done}
                                  onChange={() => handleToggleChecklistItem(task.id)}
                                />
                                {task.title}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ marginTop: 20, borderTop: "1px solid #eee", paddingTop: 14 }}>
                        <h4 style={{ marginBottom: 8 }}>
                          Bitácora de avances (visible para el cliente)
                        </h4>
                        <form
                          onSubmit={handleAddProgressLog}
                          style={{ display: "flex", gap: 6, marginBottom: 10 }}
                        >
                          <input
                            type="text"
                            value={newLogNote}
                            onChange={(e) => setNewLogNote(e.target.value)}
                            placeholder="Escribe un avance..."
                            style={{ flex: 1 }}
                          />
                          <button type="submit" className="primary">
                            Publicar
                          </button>
                        </form>
                        {(selectedProject.progress_log || []).length === 0 ? (
                          <p style={{ fontSize: 12, color: "#666" }}>Sin novedades todavía.</p>
                        ) : (
                          <div style={{ display: "grid", gap: 8 }}>
                            {(selectedProject.progress_log || []).map((entry: any) => (
                              <div
                                key={entry.id}
                                style={{
                                  background: "#f9fafb",
                                  borderRadius: 8,
                                  padding: "8px 10px",
                                  fontSize: 12,
                                }}
                              >
                                <div style={{ color: "#666", fontSize: 11 }}>{entry.date}</div>
                                <div>{entry.text}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {page === "Mis resultados" && (
                <div className="case-grid">
                  <div className="case-card" style={{ padding: 18 }}>
                    <strong>Empresas activas</strong>
                    <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                      {companies.length}
                    </div>
                  </div>
                  <div className="case-card" style={{ padding: 18 }}>
                    <strong>Publicaciones aprobadas</strong>
                    <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                      {publications.filter((p) => p.status === "Aprobado").length}
                    </div>
                  </div>
                  <div className="case-card" style={{ padding: 18 }}>
                    <strong>Cambios solicitados</strong>
                    <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                      {publications.filter((p) => p.status === "Cambios solicitados").length}
                    </div>
                  </div>
                </div>
              )}

              {page === "Portafolio" && (
                <div className="case-grid">
                  <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateCase}>
                    <h3>Agregar caso al portafolio</h3>
                    <input
                      placeholder="Nombre del cliente/caso"
                      value={newCase.name}
                      onChange={(e) => setNewCase({ ...newCase, name: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <select
                      value={newCase.category}
                      onChange={(e) => setNewCase({ ...newCase, category: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      <option value="Sitios Web">Sitios Web</option>
                      <option value="Fanpages">Fanpages</option>
                      <option value="Redes">Redes</option>
                    </select>
                    <input
                      placeholder="Resultado (ej. +140% ventas)"
                      value={newCase.result}
                      onChange={(e) => setNewCase({ ...newCase, result: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      placeholder="Testimonio"
                      value={newCase.quote}
                      onChange={(e) => setNewCase({ ...newCase, quote: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <button className="primary" type="submit" style={{ marginTop: 8 }}>
                      Agregar al portafolio <Plus size={16} />
                    </button>
                  </form>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>Portafolio actual</h3>
                    {cases.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "8px 0",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        <span>
                          <strong>{c.name}</strong> ({c.category}){" "}
                          {c.result ? `· ${c.result}` : ""}
                        </span>
                        {!c.id.startsWith("demo-") && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCase(c.id)}
                            aria-label={`Eliminar ${c.name}`}
                            style={{ background: "none", border: "0", color: "#d95114" }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {page === "Documentos" && (
                <section>
                  <h1>Documentos</h1>
                  <p>Repositorio compartido de contratos, cotizaciones aprobadas y briefs.</p>
                  <div className="case-grid">
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Contrato de servicios</strong>
                      <p>Vigente · PDF compartido</p>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Brief de campaña</strong>
                      <p>Actualizado por el equipo</p>
                    </div>
                  </div>
                </section>
              )}

              {page === "Mentes Nexus" && (
                <section>
                  <h1>Mentes Nexus</h1>
                  <p>Noticias, tendencias, datos curiosos y análisis del mundo del marketing.</p>
                  <div className="case-grid">
                    <article className="case-card" style={{ padding: 18 }}>
                      <span className="badge">Dato curioso</span>
                      <h3 style={{ marginTop: 8 }}>El gancho de los primeros 2 segundos</h3>
                      <p>
                        Los videos cortos que cambian de plano o encuadre al inicio retienen más
                        audiencia orgánica.
                      </p>
                    </article>
                    <article className="case-card" style={{ padding: 18 }}>
                      <span className="badge">Tendencia</span>
                      <h3 style={{ marginTop: 8 }}>Búsqueda social antes que buscadores</h3>
                      <p>
                        Cada vez más usuarios validan marcas y reseñas directamente en TikTok, Instagram y
                        YouTube.
                      </p>
                    </article>
                  </div>
                </section>
              )}

              {page === "Facturación" && (
                <div className="case-grid">
                  <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateBilling}>
                    <h3>Registrar cobro / plan</h3>
                    <select
                      value={newBilling.company_id}
                      onChange={(e) => setNewBilling({ ...newBilling, company_id: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      {companies.map((co) => (
                        <option key={co.id} value={co.id}>
                          {co.name}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      placeholder="Plan (ej. Plan Crecimiento Mensual)"
                      value={newBilling.plan_name}
                      onChange={(e) => setNewBilling({ ...newBilling, plan_name: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      required
                      type="number"
                      placeholder="Valor (ej. 1500000)"
                      value={newBilling.amount}
                      onChange={(e) => setNewBilling({ ...newBilling, amount: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      required
                      type="date"
                      value={newBilling.due_date}
                      onChange={(e) => setNewBilling({ ...newBilling, due_date: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <select
                      value={newBilling.status}
                      onChange={(e) =>
                        setNewBilling({
                          ...newBilling,
                          status: e.target.value as BillingItem["status"],
                        })
                      }
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="al_dia">Al día</option>
                      <option value="vencido">Vencido</option>
                    </select>
                    <input
                      placeholder="Link de pago (opcional)"
                      value={newBilling.payment_link}
                      onChange={(e) => setNewBilling({ ...newBilling, payment_link: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <button className="primary" type="submit" style={{ marginTop: 8 }}>
                      Guardar cobro <Plus size={16} />
                    </button>
                  </form>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>Estado de facturación por cliente</h3>
                    {billingItems.length === 0 ? (
                      <p style={{ fontSize: 13 }}>Aún no hay registros de facturación.</p>
                    ) : (
                      billingItems.map((item) => {
                        const badge = formatBillingStatus(item.status);
                        return (
                          <div
                            key={item.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 12,
                              padding: "12px 0",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            <div>
                              <strong>{companyNameMap[item.company_id] || "Cliente"}</strong> ·{" "}
                              {item.plan_name}
                              <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                                Valor:{" "}
                                <strong>${Number(item.amount).toLocaleString()}</strong> · Vence:{" "}
                                {item.due_date}
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: badge.color,
                                  background: badge.bg,
                                  padding: "4px 10px",
                                  borderRadius: 999,
                                }}
                              >
                                {badge.label}
                              </span>
                              {item.status !== "al_dia" && (
                                <>
                                  <a
                                    href={buildWhatsAppReminderUrl(
                                      item,
                                      companyNameMap[item.company_id] || "Cliente",
                                      companyWhatsappMap[item.company_id]
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="primary"
                                    style={{
                                      display: "inline-flex",
                                      textDecoration: "none",
                                      padding: "6px 12px",
                                      fontSize: 12,
                                    }}
                                  >
                                    WhatsApp <MessageCircle size={14} />
                                  </a>
                                  <button
                                    type="button"
                                    className="text-button"
                                    onClick={() => handleMarkBillingPaid(item.id)}
                                  >
                                    Marcar pagado
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </section>
